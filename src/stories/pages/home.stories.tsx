import type { Meta, StoryObj } from "@storybook/tanstack-react"
import { mocked } from "storybook/test"
import { page } from "../../../.storybook/router"
import { light, mobile } from "../../../.storybook/scenarios"
import { getNowPlaying } from "@/lib/spotify"
import { Route } from "@/routes/index"

const meta = {
  title: "Pages/Home",
  parameters: { layout: "fullscreen", ...page(Route) },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** The latest projects and posts, and what's playing on Spotify (from the fixture in .storybook/preview.tsx). */
export const Default: Story = {}

export const Mobile: Story = { ...Default, ...mobile }

export const LightTheme: Story = { ...Default, ...light }

/** Spotify has nothing playing, so the section isn't there. */
export const NothingPlaying: Story = {
  ...Default,
  beforeEach: () => {
    mocked(getNowPlaying).mockResolvedValue(null)
  },
}
