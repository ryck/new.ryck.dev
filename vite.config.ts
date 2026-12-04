import { defineConfig } from "vite"
import { devtools } from "@tanstack/devtools-vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import { nitro } from "nitro/vite"
import viteReact from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { site } from "./src/content/site.ts"
import { mdxPlugin } from "./src/lib/mdx/vite-plugin.ts"
import { readPublishedPosts } from "./src/lib/mdx/post-files.ts"
import { pages } from "./src/lib/pages.ts"
import { siteStatsPlugin } from "./src/lib/site-stats.ts"

// Rendered on each request (and cached), not at build time: /stats shows live
// numbers, and /blog filters by its query string, which a static file ignores
const serverRendered = new Set(["/stats", "/blog"])

/**
 * Top-level pages and every published post, for the sitemap (newest post date
 * on the blog) and for prerendering to static HTML at build time.
 */
function sitePages() {
  const posts = readPublishedPosts().toSorted((a, b) =>
    (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "")
  )
  return [
    ...pages.map(({ to }) => ({
      path: to,
      sitemap: to === "/blog" ? { lastmod: posts[0]?.publishedAt } : undefined,
      prerender: serverRendered.has(to) ? { enabled: false } : undefined,
    })),
    ...posts.map((post) => ({
      path: `/blog/${post.slug}`,
      sitemap: { lastmod: post.updatedAt ?? post.publishedAt },
    })),
    // Prerendered, but not linked from the nav, so left out of the sitemap
    { path: "/snowfall", sitemap: { exclude: true } },
  ]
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
    // The site's own numbers for the Stats page, counted from its files
    siteStatsPlugin(),
    tailwindcss(),
    // Blog posts compile to modules at build time; must run before React's plugin
    mdxPlugin(),
    tanstackStart({
      // Writes a static sitemap.xml into the build from these pages
      sitemap: { enabled: true, host: site.url },
      pages: sitePages(),
      // Renders the pages above to HTML at build time, served as static files.
      // Only the listed pages: no following links or guessing routes, which
      // would also try the 404 and 500 pages
      prerender: {
        enabled: true,
        crawlLinks: false,
        autoStaticPathsDiscovery: false,
      },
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
        // A new pick on every visit, so neither browsers nor the CDN may keep it
        "/blog/random": { headers: { "Cache-Control": "no-store" } },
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
