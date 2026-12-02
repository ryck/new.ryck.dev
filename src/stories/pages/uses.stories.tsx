import type { Meta, StoryObj } from "@storybook/react-vite"
import { pageStory } from "../../../.storybook/router"
import { light, mobile } from "../../../.storybook/scenarios"
import { Route } from "@/routes/uses"

const meta = {
  title: "Pages/Uses",
  parameters: { page: true, layout: "fullscreen" },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: pageStory(Route, { path: "/uses" }),
}

export const Mobile: Story = { ...Default, ...mobile }

export const LightTheme: Story = { ...Default, ...light }
