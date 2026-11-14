import { defineConfig } from "vite"
import { devtools } from "@tanstack/devtools-vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import { nitro } from "nitro/vite"
import viteReact from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import mdx from "@mdx-js/rollup"
import rehypeShiki from "@shikijs/rehype"
import rehypeAutolinkHeadings from "rehype-autolink-headings"
import rehypeSlug from "rehype-slug"
import remarkFrontmatter from "remark-frontmatter"
import remarkGfm from "remark-gfm"
import remarkMdxFrontmatter from "remark-mdx-frontmatter"
import type { ShikiTransformer } from "shiki"
import { site } from "./src/content/site.ts"
import { readPublishedPosts } from "./src/lib/mdx/post-files.ts"
import { remarkReadingTime } from "./src/lib/mdx/remark-reading-time.ts"
import { pages } from "./src/lib/pages.ts"

/** Top-level pages and every published post, newest post date on the blog. */
function sitemapPages() {
  const posts = readPublishedPosts().toSorted((a, b) =>
    (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "")
  )
  return [
    ...pages.map(({ to }) => ({
      path: to,
      sitemap: to === "/blog" ? { lastmod: posts[0]?.publishedAt } : undefined,
    })),
    ...posts.map((post) => ({
      path: `/blog/${post.slug}`,
      sitemap: { lastmod: post.publishedAt },
    })),
  ]
}

// Lets the code block component label the language
const languageAttribute: ShikiTransformer = {
  name: "language-attribute",
  pre(node) {
    node.properties["data-language"] = this.options.lang
  },
}

const config = defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    // resvg (used by /og) loads a native .node binary, which the dev optimiser
    // can't bundle. Every environment skips it: the client's dependency scan also
    // sees the import, as /og is a route file
    {
      name: "skip-optimizing-resvg",
      configEnvironment: () => ({
        optimizeDeps: { exclude: ["@resvg/resvg-js"] },
      }),
    },
    devtools(),
    tailwindcss(),
    // Blog posts compile to modules at build time; must run before React's plugin
    {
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
    },
    tanstackStart({
      // Writes a static sitemap.xml into the build from these pages
      sitemap: { enabled: true, host: site.url },
      pages: sitemapPages(),
    }),
    // nitro() builds the server for the host it detects, such as Vercel
    nitro({
      routeRules: {
        "/**": {
          headers: {
            // Nobody else gets to put the site in a frame
            "X-Frame-Options": "DENY",
            "Content-Security-Policy": "frame-ancestors 'none'",
            // Vercel sends two years already; this extends it to subdomains,
            // which are all on Vercel too
            "Strict-Transport-Security": "max-age=63072000; includeSubDomains",
            "X-Content-Type-Options": "nosniff",
            // Other sites see the origin, not the full URL
            "Referrer-Policy": "strict-origin-when-cross-origin",
            // The site uses none of these, so no script on it can either
            "Permissions-Policy":
              "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
          },
        },
        "/favicons/**": {
          headers: { "Cache-Control": "public, max-age=31536000, immutable" },
        },
        // The registered type (RFC 6350), rather than the older text/x-vcard
        "/ryck.vcf": {
          headers: { "Content-Type": "text/vcard; charset=utf-8" },
        },
      },
    }),
    viteReact({ include: /\.(mdx|js|jsx|ts|tsx)$/ }),
  ],
})

export default config
