import { fileURLToPath } from "node:url"
import type { StorybookConfig } from "@storybook/tanstack-react"

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(ts|tsx)"],
  // No docs addon: its MDX compiler also picks up the blog's .mdx posts,
  // which the site's own MDX plugin compiles
  addons: [
    "@storybook/addon-a11y",
    "@storybook/addon-vitest",
    "msw-storybook-addon",
  ],
  framework: {
    name: "@storybook/tanstack-react",
    // Stories get the parts of the site's Vite setup they need, rather than
    // the app's whole config (see vite.config.ts here)
    options: {
      builder: {
        viteConfigPath: fileURLToPath(
          new URL("./vite.config.ts", import.meta.url)
        ),
      },
    },
  },
  // The site's public files, plus MSW's service worker, kept out of the site
  staticDirs: ["../public", "./public"],
}

export default config
