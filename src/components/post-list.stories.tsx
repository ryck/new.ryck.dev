import type { Meta, StoryObj } from "@storybook/tanstack-react"
import { PostList } from "@/components/post-list"
import { getPosts } from "@/lib/posts"

const posts = getPosts()

const meta = {
  title: "Components/PostList",
  component: PostList,
  args: { posts: posts.slice(0, 3) },
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-page">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PostList>

export default meta
type Story = StoryObj<typeof meta>

/** The latest posts, as on the home page. */
export const Latest: Story = {}

/** English and Spanish posts mixed, as the blog lists them. */
export const Year: Story = {
  args: { posts: posts.filter((post) => post.publishedAt.startsWith("2008")) },
}
