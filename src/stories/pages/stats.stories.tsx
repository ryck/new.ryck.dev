import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  gitHubStats,
  npmStats,
  spotifyStats,
} from "../../../.storybook/fixtures"
import { pageStory } from "../../../.storybook/router"
import { mobile } from "../../../.storybook/scenarios"
import { lifeStats } from "@/lib/life"
import { getBlogStats } from "@/lib/posts"
import { Route } from "@/routes/stats"

// The stats page. GitHub, Spotify and npm come from server functions, which
// Storybook swaps for the mocks in .storybook/mocks

const meta = {
  title: "Pages/Stats",
  parameters: { page: true, layout: "fullscreen" },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const stats = (loader?: () => unknown): Story => ({
  render: pageStory(Route, { path: "/stats", loader }),
})

export const AllSources = stats()

/** Each source can fail on its own; the rest of the page still shows. */
export const SourcesDown = stats(() => ({
  life: lifeStats(new Date()),
  blog: getBlogStats(),
  github: null,
  spotify: null,
  npm: null,
}))

/** No GitHub token for streaks, and no Spotify listening history. */
export const WithoutExtras = stats(() => ({
  life: lifeStats(new Date()),
  blog: getBlogStats(),
  github: { ...gitHubStats, contributions: null },
  spotify: { ...spotifyStats, recent: null },
  npm: npmStats,
}))

export const Mobile: Story = { ...stats(), ...mobile }
