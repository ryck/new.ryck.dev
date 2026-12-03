import { readFile } from "node:fs/promises"
import mdx from "@mdx-js/rollup"
import rehypeShiki from "@shikijs/rehype"
import rehypeAutolinkHeadings from "rehype-autolink-headings"
import rehypeSlug from "rehype-slug"
import remarkFrontmatter from "remark-frontmatter"
import remarkGfm from "remark-gfm"
import remarkMdxFrontmatter from "remark-mdx-frontmatter"
import type { ShikiTransformer } from "shiki"
import type { Plugin } from "vite"
import { parse as parseYaml } from "yaml"
import { postHeadings } from "./headings.ts"
import { remarkExcerpt } from "./remark-excerpt.ts"
import { readingStats, remarkReadingTime } from "./remark-reading-time.ts"

// Lets the code block component label the language
const languageAttribute: ShikiTransformer = {
  name: "language-attribute",
  pre(node) {
    node.properties["data-language"] = this.options.lang
  },
}

const FRONTMATTER_QUERY = "?frontmatter"
// Virtual, so the MDX compiler never sees it
const FRONTMATTER_PREFIX = "\0mdx-frontmatter:"

/**
 * `post.mdx?frontmatter` is just the post's frontmatter, plus reading time and
 * headings, as its own small module. Listings import this rather than the
 * post: a module lives in a single chunk, so importing the compiled post's
 * `frontmatter` export, even eagerly, also loads and preloads its body on
 * every page.
 */
function frontmatterPlugin(): Plugin {
  return {
    name: "mdx-frontmatter",
    enforce: "pre",
    async resolveId(source, importer) {
      if (!source.endsWith(FRONTMATTER_QUERY)) return null
      const post = await this.resolve(
        source.slice(0, -FRONTMATTER_QUERY.length),
        importer,
        { skipSelf: true }
      )
      return post && `${FRONTMATTER_PREFIX}${post.id}`
    },
    async load(id) {
      if (!id.startsWith(FRONTMATTER_PREFIX)) return null
      const path = id.slice(FRONTMATTER_PREFIX.length)
      this.addWatchFile(path)
      const source = await readFile(path, "utf8")
      // Parsed as remark-mdx-frontmatter does, with the same reading time
      const yaml = source.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1]
      const frontmatter = {
        ...(yaml ? parseYaml(yaml) : {}),
        ...readingStats(source),
        headings: postHeadings(source),
      }
      return `export default ${JSON.stringify(frontmatter)}`
    },
  }
}

/**
 * Compiles blog posts to modules, with their frontmatter, reading time, heading
 * links and highlighted code. Shared by the site (vite.config.ts) and
 * Storybook (.storybook/vite.config.ts); must run before React's plugin.
 */
export function mdxPlugin() {
  return [
    frontmatterPlugin(),
    {
      enforce: "pre",
      ...mdx({
        remarkPlugins: [
          remarkFrontmatter,
          remarkReadingTime,
          remarkExcerpt,
          remarkMdxFrontmatter,
          remarkGfm,
        ],
        rehypePlugins: [
          rehypeSlug,
          [
            rehypeAutolinkHeadings,
            {
              behavior: "append",
              properties: {
                className: ["heading-anchor"],
                ariaHidden: true,
                tabIndex: -1,
              },
              content: { type: "text", value: "#" },
            },
          ],
          [
            rehypeShiki,
            {
              // Colours come from CSS variables, switched by the .dark class in styles.css
              themes: { light: "github-light", dark: "github-dark-default" },
              defaultColor: false,
              defaultLanguage: "text",
              fallbackLanguage: "text",
              transformers: [languageAttribute],
            },
          ],
        ],
      }),
    },
  ]
}
