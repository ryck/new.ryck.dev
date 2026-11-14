import type { Decorator, Preview } from "@storybook/react-vite"
import { mswLoader } from "msw-storybook-addon/csf3"
import { withRouter } from "./router"
// oxlint-disable-next-line import/no-unassigned-import -- the site's styles
import "../src/styles.css"

/**
 * Applies the toolbar's theme the way the site's theme script does (see
 * src/lib/theme.ts), so the theme button shows it too. It runs before the
 * story renders, rather than in an effect, which stories that wait for data
 * (pages, Bluesky replies) would hold up.
 */
const withTheme: Decorator = (Story, { globals }) => {
  const theme = globals.theme === "light" ? "light" : "dark"
  document.documentElement.classList.toggle("dark", theme === "dark")
  document.documentElement.dataset.themeChoice = theme
  try {
    sessionStorage.setItem("theme", theme)
  } catch {
    // The story still shows the theme without storage
  }
  return <Story />
}

const preview: Preview = {
  // Starts MSW, which stories use to mock the requests the browser makes
  loaders: [mswLoader()],
  // Later decorators wrap earlier ones
  decorators: [withRouter, withTheme],
  globalTypes: {
    theme: {
      description: "Site theme",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "dark", title: "Dark", icon: "moon" },
          { value: "light", title: "Light", icon: "sun" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: "dark" },
  parameters: {
    layout: "centered",
    controls: {
      matchers: { color: /(background|color)$/i, date: /Date$/i },
    },
    a11y: {
      // Shown in the Accessibility panel; doesn't fail anything yet
      test: "todo",
    },
  },
}

export default preview
