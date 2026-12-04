import type { Meta, StoryObj } from "@storybook/tanstack-react"
import { page } from "../../../.storybook/router"
import { Route as NotFoundRoute } from "@/routes/404"
import { Route as ServerErrorRoute } from "@/routes/500"

// The error pages, through the /404 and /500 test routes

const meta = {
  title: "Pages/Errors",
  parameters: { layout: "fullscreen" },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const NotFound: Story = {
  parameters: page(NotFoundRoute),
}

/** Shows the error, to copy into a bug report. */
export const ServerError: Story = {
  parameters: { ...page(ServerErrorRoute), expectServerError: true },
}
