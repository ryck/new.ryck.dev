import type { Meta, StoryObj } from "@storybook/react-vite"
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
  parameters: { path: "/blog/unifi-sky-usg-setup" },
  render: () => <NotFound />,
}

/**
 * An old link with many words. The heading's grep lists the ones that matched
 * a post, as many as fit on a phone; the rest are still searched for.
 */
export const NotFoundWithLongPath: Story = {
  parameters: {
    path: "/2008/04/wordpress-plugin-twitter-lastfm-delicious-iphone-review",
  },
  render: () => <NotFound />,
}

export const NotFoundWithoutSuggestions: Story = {
  parameters: { path: "/xyz" },
  render: () => <NotFound />,
}

export const ServerErrorPage: Story = {
  render: () => (
    <ServerError
      error={new Error("Couldn't reach the database")}
      reset={() => {}}
      info={{ componentStack: "" }}
    />
  ),
}
