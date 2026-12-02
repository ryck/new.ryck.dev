import { fileURLToPath } from "node:url"
import type { StorybookConfig } from "@storybook/react-vite"

const mock = (name: string) =>
  fileURLToPath(new URL(`./mocks/${name}.ts`, import.meta.url))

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
    name: "@storybook/react-vite",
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
  viteFinal: (viteConfig) => ({
    ...viteConfig,
    resolve: {
      ...viteConfig.resolve,
      // Server functions can't run in Storybook, so their modules are
      // swapped for mocks that stories can set (see .storybook/mocks).
      // Requests the browser makes itself are mocked with MSW instead
      alias: [
        { find: /^@\/lib\/stats$/, replacement: mock("stats") },
        { find: /^@\/lib\/spotify$/, replacement: mock("spotify") },
        { find: /^@\/lib\/health$/, replacement: mock("health") },
        { find: /^@\/lib\/flights$/, replacement: mock("flights") },
        ...(Array.isArray(viteConfig.resolve?.alias)
          ? viteConfig.resolve.alias
          : []),
      ],
    },
  }),
}

export default config
