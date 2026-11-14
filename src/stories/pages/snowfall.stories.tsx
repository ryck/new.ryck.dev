import type { Meta, StoryObj } from "@storybook/react-vite"
import { pageStory } from "../../../.storybook/router"
import { light, mobile } from "../../../.storybook/scenarios"
import { Route } from "@/routes/snowfall"

const meta = {
  title: "Pages/Snowfall",
  parameters: { page: true, layout: "fullscreen" },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** The snow needs HTML-in-Canvas (Chrome 157+); elsewhere the text shows still. */
export const Default: Story = {
  render: pageStory(Route, { path: "/snowfall" }),
}

export const Mobile: Story = { ...Default, ...mobile }

export const LightTheme: Story = { ...Default, ...light }
