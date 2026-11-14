import type { Meta, StoryObj } from "@storybook/react-vite"
import { mockFetch } from "../../.storybook/helpers"
import { BlueskyComments } from "@/components/bluesky-comments"

const RICK = "did:plc:rick"
const avatar = "/avatar.jpg"

const post = (
  id: string,
  text: string,
  {
    did = "did:plc:reader",
    handle = "reader.bsky.social",
    name = "A Reader",
    hoursAgo = 2,
    likes = 0,
  } = {}
) => ({
  uri: `at://${did}/app.bsky.feed.post/${id}`,
  author: { did, handle, displayName: name, avatar },
  record: {
    text,
    createdAt: new Date(Date.now() - hoursAgo * 3_600_000).toISOString(),
  },
  likeCount: likes,
  replyCount: 0,
})

const rick = { did: RICK, handle: "ryck.dev", name: "Ricardo Gonzalez" }

/** A thread shaped like Bluesky's getPostThread response. */
const thread = {
  post: { ...post("root", "New post!", rick), likeCount: 24, repostCount: 3 },
  replies: [
    {
      post: post("a", "Great write-up, the Sky part saved me an afternoon.", {
        hoursAgo: 5,
        likes: 4,
      }),
      replies: [
        {
          post: post("b", "Thanks! Glad it helped 🙌", {
            ...rick,
            hoursAgo: 4,
          }),
        },
      ],
    },
    {
      post: post("c", "Does this still work with the new router?", {
        did: "did:plc:other",
        handle: "other.bsky.social",
        name: "Someone Else",
        hoursAgo: 1,
      }),
    },
  ],
}

const url = "https://bsky.app/profile/ryck.dev/post/root"

const meta = {
  title: "Components/BlueskyComments",
  component: BlueskyComments,
  args: { url },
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

/** Replies load from Bluesky's API in the browser, mocked here. */
export const WithReplies: Story = {
  beforeEach: () => mockFetch("getPostThread", { body: { thread } }),
}

export const NoReplies: Story = {
  beforeEach: () =>
    mockFetch("getPostThread", {
      body: { thread: { ...thread, replies: [] } },
    }),
}

export const Loading: Story = {
  beforeEach: () =>
    mockFetch("getPostThread", { body: { thread }, delay: 60_000 }),
}

export const Unavailable: Story = {
  beforeEach: () => mockFetch("getPostThread", { status: 500 }),
}
