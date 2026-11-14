import { fileURLToPath } from "node:url"
import type { StorybookConfig } from "@storybook/react-vite"
import type { PluginOption } from "vite"

const mock = (name: string) =>
  fileURLToPath(new URL(`./mocks/${name}.ts`, import.meta.url))

/**
 * The app's plugins to drop: TanStack Start (server functions, routes, SSR),
 * Nitro (the server) and devtools only make sense in the full app; Tailwind,
 * MDX and React stay, so styles and blog posts work as on the site.
 */
const dropped = /^(tanstack|@tanstack\/devtools|nitro)/

const isDropped = (plugin: PluginOption) =>
  !!plugin &&
  typeof plugin === "object" &&
  "name" in plugin &&
  dropped.test(plugin.name)

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(ts|tsx)"],
  // No docs addon: its MDX compiler also picks up the blog's .mdx posts,
  // which the site's own MDX plugin compiles
  addons: ["@storybook/addon-a11y", "msw-storybook-addon"],
  framework: "@storybook/react-vite",
  // The site's public files, plus MSW's service worker, kept out of the site
  staticDirs: ["../public", "./public"],
  async viteFinal(viteConfig) {
    // Plugin lists nest, and some entries are promises
    const flatten = async (
      options: Array<PluginOption>
    ): Promise<Array<PluginOption>> =>
      (
        await Promise.all(
          options.map(async (option) => {
            const plugin = await option
            return Array.isArray(plugin) ? flatten(plugin) : [plugin]
          })
        )
      ).flat()
    const plugins = await flatten(viteConfig.plugins ?? [])
    return {
      ...viteConfig,
      plugins: plugins.filter((plugin) => !isDropped(plugin)),
      resolve: {
        ...viteConfig.resolve,
        // Server functions can't run in Storybook, so their modules are
        // swapped for mocks that stories can set (see .storybook/mocks).
        // Requests the browser makes itself are mocked with MSW instead
        alias: [
          { find: /^@\/lib\/stats$/, replacement: mock("stats") },
          { find: /^@\/lib\/spotify$/, replacement: mock("spotify") },
          ...(Array.isArray(viteConfig.resolve?.alias)
            ? viteConfig.resolve.alias
            : []),
        ],
      },
    }
  },
}

export default config
