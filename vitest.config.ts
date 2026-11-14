import { readFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin"
import { playwright } from "@vitest/browser-playwright"
import type { Plugin } from "vite"
import { defineConfig } from "vitest/config"

const postsDir = fileURLToPath(new URL("src/content/posts/", import.meta.url))

/**
 * Storybook's test plugin stubs every .mdx file, as it would its own MDX docs
 * pages, which would empty the blog. This loads posts from disk first, so they
 * compile as they do on the site (Vite takes the first plugin to answer).
 */
const loadBlogPosts: Plugin = {
  name: "load-blog-posts",
  enforce: "pre",
  // Globs import posts relative to the importing file, or from the root
  resolveId(id, importer) {
    if (!id.endsWith(".mdx")) return null
    const file = id.startsWith("/src/")
      ? fileURLToPath(new URL(`.${id}`, import.meta.url))
      : importer
        ? resolve(dirname(importer), id)
        : id
    return file.startsWith(postsDir) ? file : null
  },
  load(id) {
    return id.startsWith(postsDir) && id.endsWith(".mdx")
      ? readFileSync(id, "utf8")
      : null
  },
}

// Two kinds of test. Unit tests cover the plain functions in src, without the
// app's Vite plugins (Start, MDX, Tailwind). Story tests render every
// Storybook story in Chrome, running its play steps and an accessibility
// check, with Storybook's own Vite setup (.storybook/main.ts). Browser tests
// against the built site are in e2e/ and run with Playwright
export default defineConfig({
  test: {
    projects: [
      {
        resolve: { tsconfigPaths: true },
        test: {
          name: "unit",
          include: ["src/**/*.test.ts"],
        },
      },
      {
        // Storybook's Vite setup, as Storybook itself uses
        extends: "./.storybook/vite.config.ts",
        plugins: [
          loadBlogPosts,
          storybookTest({
            configDir: fileURLToPath(new URL(".storybook", import.meta.url)),
          }),
        ],
        test: {
          name: "storybook",
          browser: {
            enabled: true,
            headless: true,
            // The installed Chrome, as the e2e tests use, so nothing downloads
            provider: playwright({ launchOptions: { channel: "chrome" } }),
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
})
