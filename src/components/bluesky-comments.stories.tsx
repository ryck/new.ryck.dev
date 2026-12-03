import type { Meta, StoryObj } from "@storybook/tanstack-react"
import {
  blueskyHandlers,
  blueskyPostUrl,
  busyThread,
  emptyThread,
  sampleThread,
} from "../../.storybook/bluesky"
import { BlueskyComments } from "@/components/bluesky-comments"

// Replies load from Bluesky's API in the browser, mocked here with MSW. The
// Post page stories show them under a real post

const meta = {
  title: "Components/BlueskyComments",
  component: BlueskyComments,
  args: { url: blueskyPostUrl },
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-page">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof BlueskyComments>

export default meta
type Story = StoryObj<typeof meta>

export const WithReplies: Story = {
  beforeEach({ msw }) {
    msw.use(blueskyHandlers.thread(sampleThread))
  },
}

/** A dozen replies, some nested as deep as the site shows. */
export const BusyThread: Story = {
  beforeEach({ msw }) {
    msw.use(blueskyHandlers.thread(busyThread))
  },
}

export const NoReplies: Story = {
  beforeEach({ msw }) {
    msw.use(blueskyHandlers.thread(emptyThread))
  },
}

/** Renders nothing until the replies arrive, so the page doesn't jump. */
export const Loading: Story = {
  beforeEach({ msw }) {
    msw.use(blueskyHandlers.loading())
  },
}

export const Unavailable: Story = {
  beforeEach({ msw }) {
    msw.use(blueskyHandlers.error())
  },
}
