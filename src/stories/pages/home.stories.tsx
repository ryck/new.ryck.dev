import type { Meta, StoryObj } from "@storybook/react-vite"
import { pageStory } from "../../../.storybook/router"
import { light, mobile } from "../../../.storybook/scenarios"
import { getNowPlaying } from "@/lib/spotify"
import { Route } from "@/routes/index"

// In Storybook, @/lib/spotify is the mock in .storybook/mocks/spotify.ts
const mockedGetNowPlaying = getNowPlaying as unknown as {
  mockResolvedValueOnce: (value: null) => void
}

const meta = {
  title: "Pages/Home",
  parameters: { page: true, layout: "fullscreen" },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** The latest projects and posts, and what's playing on Spotify (from the mock in .storybook/mocks). */
export const Default: Story = {
  render: pageStory(Route, { path: "/" }),
}

export const Mobile: Story = { ...Default, ...mobile }

export const LightTheme: Story = { ...Default, ...light }

/** Spotify has nothing playing, so the section isn't there. */
export const NothingPlaying: Story = {
  ...Default,
  beforeEach: () => {
    mockedGetNowPlaying.mockResolvedValueOnce(null)
  },
}
