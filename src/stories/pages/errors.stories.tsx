import type { Meta, StoryObj } from "@storybook/react-vite"
import { pageStory } from "../../../.storybook/router"
import { Route as NotFoundRoute } from "@/routes/404"
import { Route as ServerErrorRoute } from "@/routes/500"

// The error pages, through the /404 and /500 test routes

const meta = {
  title: "Pages/Errors",
  parameters: { page: true, layout: "fullscreen" },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const NotFound: Story = {
  render: pageStory(NotFoundRoute, { path: "/404" }),
}

/** Shows the error, to copy into a bug report. */
export const ServerError: Story = {
  render: pageStory(ServerErrorRoute, { path: "/500" }),
}
