import type { Meta, StoryObj } from "@storybook/tanstack-react"
import { mocked } from "storybook/test"
import { NowPlaying } from "@/components/now-playing"
import { getNowPlaying } from "@/lib/spotify"

const meta = {
  title: "Components/NowPlaying",
  component: NowPlaying,
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-page">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof NowPlaying>

export default meta
type Story = StoryObj<typeof meta>

/** The bars follow random noise, as Spotify doesn't share the audio. */
export const Playing: Story = {}

/** Renders nothing, so the home page simply has no section. */
export const NothingPlaying: Story = {
  beforeEach: () => {
    mocked(getNowPlaying).mockResolvedValue(null)
  },
}
