import type { Meta, StoryObj } from "@storybook/tanstack-react"
import { Blaze } from "@/components/canvasui/Blaze"
import { Glitch } from "@/components/canvasui/Glitch"
import { Snowfall } from "@/components/canvasui/Snowfall"

// canvasui's effects draw their content into a canvas, which needs a browser
// with HTML-in-Canvas (Chrome 157+). Elsewhere the content shows unchanged

function Sample() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
      <p className="font-mono text-7xl font-semibold text-primary">ryck</p>
      <p className="text-lg">Effects on real HTML</p>
    </div>
  )
}

const meta = {
  title: "Components/Effects",
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-page p-6">
        <Story />
      </div>
    ),
  ],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** Used by the 404 and 500 headings. */
export const GlitchEffect: Story = {
  render: () => (
    <Glitch interval={2.5} className="h-72 w-full">
      <Sample />
    </Glitch>
  ),
}

/** Used by the /snowfall page. */
export const SnowfallEffect: Story = {
  render: () => (
    <Snowfall className="h-72 w-full">
      <Sample />
    </Snowfall>
  ),
}

/** Not used on the site yet. */
export const BlazeEffect: Story = {
  render: () => (
    <Blaze className="h-72 w-full">
      <Sample />
    </Blaze>
  ),
}
