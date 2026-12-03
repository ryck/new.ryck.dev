import type { Meta, StoryObj } from "@storybook/tanstack-react"
import type { MDXContent } from "mdx/types"
import { mdxComponents } from "@/components/mdx/mdx-components"
import { PostVideo } from "@/components/mdx/post-video"
import { loadPostContent } from "@/lib/posts"

// How posts render: a real post through the site's MDX components, and the
// video embed old posts use

const meta = {
  title: "Components/Post content",
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-page">
        <Story />
      </div>
    ),
  ],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** A post with headings, links, a list and code blocks. */
export const Post: Story = {
  loaders: [async () => ({ Content: await loadPostContent("unifi-usg-sky") })],
  render: (_, { loaded }) => {
    const Content = loaded.Content as MDXContent
    return (
      <div className="typeset typeset-post">
        <Content components={mdxComponents} />
      </div>
    )
  },
}

export const Video: Story = {
  render: () => <PostVideo title="Big Buck Bunny" youtube="aqz-KE-bpKQ" />,
}
