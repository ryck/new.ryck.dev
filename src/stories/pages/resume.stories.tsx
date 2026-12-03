import type { Meta, StoryObj } from "@storybook/tanstack-react"
import { page } from "../../../.storybook/router"
import { light, mobile } from "../../../.storybook/scenarios"
import { Route } from "@/routes/resume"

const meta = {
  title: "Pages/Resume",
  parameters: { layout: "fullscreen", ...page(Route) },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** Contact card, intro, experience and skills. */
export const Default: Story = {}

export const Mobile: Story = { ...Default, ...mobile }

export const LightTheme: Story = { ...Default, ...light }
