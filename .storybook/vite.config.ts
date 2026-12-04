import tailwindcss from "@tailwindcss/vite"
import viteReact from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { mdxPlugin } from "../src/lib/mdx/vite-plugin.ts"
import { siteStatsPlugin } from "../src/lib/site-stats.ts"

// What stories need from the site's Vite setup (vite.config.ts): its imports,
// styles, blog posts and the site's own stats. The rest (TanStack Start's
// server functions and routes, Nitro's server, the devtools) only works in the
// full app. Used by Storybook (main.ts) and the story tests (vitest.config.ts)
export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    tailwindcss(),
    mdxPlugin(),
    siteStatsPlugin(),
    viteReact({ include: /\.(mdx|js|jsx|ts|tsx)$/ }),
  ],
})
