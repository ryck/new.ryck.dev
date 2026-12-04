import type { Decorator, Preview } from "@storybook/tanstack-react"
import { mswLoader } from "msw-storybook-addon/csf3"
import { mocked } from "storybook/test"
import {
  flightStats,
  gitHubStats,
  healthToday,
  nowPlaying,
  npmStats,
  spotifyStats,
} from "./fixtures"
import { pageError, storyRouter } from "./router"
// oxlint-disable-next-line import/no-unassigned-import -- the site's styles
import "../src/styles.css"
import { getFlightStats } from "../src/lib/flights"
import { getHealthStats } from "../src/lib/health"
import { getNowPlaying, getSpotifyStats } from "../src/lib/spotify"
import { getGitHubStats, getNpmStats } from "../src/lib/stats"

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
  // Storybook's framework turns every server function into a mock that
  // returns nothing. These are the answers every story starts with; a story
  // changes one with mocked(), as NowPlaying's stories do
  beforeEach() {
    mocked(getGitHubStats).mockResolvedValue(gitHubStats)
    mocked(getNpmStats).mockResolvedValue(npmStats)
    mocked(getNowPlaying).mockResolvedValue(nowPlaying)
    mocked(getSpotifyStats).mockResolvedValue(spotifyStats)
    mocked(getHealthStats).mockResolvedValue(healthToday)
    mocked(getFlightStats).mockResolvedValue(flightStats)
    pageError.current = undefined
  },
  // A page story that ends on the 500 page fails, with the error behind it,
  // unless showing that page is the point (`expectServerError`)
  afterEach({ parameters }) {
    if (pageError.current === undefined || parameters.expectServerError) return
    throw new Error("The page failed and showed the 500 page", {
      cause: pageError.current,
    })
  },
  decorators: [withTheme],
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
    ...storyRouter,
    layout: "centered",
    controls: {
      matchers: { color: /(background|color)$/i, date: /Date$/i },
    },
    a11y: {
      // Any violation fails the story's test (pnpm test:stories)
      test: "error",
    },
  },
}

export default preview
