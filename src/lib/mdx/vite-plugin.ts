import mdx from "@mdx-js/rollup"
import rehypeShiki from "@shikijs/rehype"
import rehypeAutolinkHeadings from "rehype-autolink-headings"
import rehypeSlug from "rehype-slug"
import remarkFrontmatter from "remark-frontmatter"
import remarkGfm from "remark-gfm"
import remarkMdxFrontmatter from "remark-mdx-frontmatter"
import type { ShikiTransformer } from "shiki"
import { remarkReadingTime } from "./remark-reading-time.ts"

// Lets the code block component label the language
const languageAttribute: ShikiTransformer = {
  name: "language-attribute",
  pre(node) {
    node.properties["data-language"] = this.options.lang
  },
}

/**
 * Compiles blog posts to modules, with their frontmatter, reading time, heading
 * links and highlighted code. Shared by the site (vite.config.ts) and
 * Storybook (.storybook/vite.config.ts); must run before React's plugin.
 */
export function mdxPlugin() {
  return {
    enforce: "pre",
    ...mdx({
      remarkPlugins: [
        remarkFrontmatter,
        remarkReadingTime,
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
            themes: { light: "github-light", dark: "github-dark" },
            defaultColor: false,
            defaultLanguage: "text",
            fallbackLanguage: "text",
            transformers: [languageAttribute],
          },
        ],
      ],
    }),
  }
}
