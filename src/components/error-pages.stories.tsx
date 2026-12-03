import type { Meta, StoryObj } from "@storybook/tanstack-react"
import { atPath } from "../../.storybook/router"
import { NotFound } from "@/components/404"
import { ServerError } from "@/components/500"
import { ErrorHeading } from "@/components/error-heading"

// The 404 and 500 pages' content and their glitching heading. The glitch needs
// a browser that can draw HTML into a canvas (Chrome 157+); elsewhere the
// heading shows still

const meta = {
  title: "Components/Error pages",
  parameters: { layout: "fullscreen" },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Heading: Story = {
  render: () => (
    <div className="mx-auto max-w-page px-6">
      <ErrorHeading code={404} title="Page not found" />
    </div>
  ),
}

/** A mistyped post link, so the page suggests posts that match it. */
export const NotFoundWithSuggestions: Story = {
  parameters: atPath("/blog/unifi-sky-usg-setup"),
  render: () => <NotFound />,
}

/**
 * An old link with many words. The heading's grep lists the ones that matched
 * a post, as many as fit on a phone; the rest are still searched for.
 */
export const NotFoundWithLongPath: Story = {
  parameters: atPath(
    "/2008/04/wordpress-plugin-twitter-lastfm-delicious-iphone-review"
  ),
  render: () => <NotFound />,
}

export const NotFoundWithoutSuggestions: Story = {
  parameters: atPath("/xyz"),
  render: () => <NotFound />,
}

// A fixed stack, like one from the live site. A real one would point into
// Storybook's own files and change from run to run
const databaseError = Object.assign(new Error("Couldn't reach the database"), {
  stack: `Error: Couldn't reach the database
    at getStats (https://ryck.dev/assets/stats-DfYnjwlK.js:1:2048)
    at async loader (https://ryck.dev/assets/stats-DfYnjwlK.js:1:4096)
    at async loadRouteMatch (https://ryck.dev/assets/index-DulOAOP7.js:12:8192)`,
})

export const ServerErrorPage: Story = {
  render: () => (
    <ServerError
      error={databaseError}
      reset={() => {}}
      info={{ componentStack: "" }}
    />
  ),
}
