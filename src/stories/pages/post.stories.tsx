import type { Meta, StoryObj } from "@storybook/tanstack-react"
import {
  blueskyHandlers,
  blueskyPostUrl,
  busyThread,
  emptyThread,
  sampleThread,
} from "../../../.storybook/bluesky"
import { page } from "../../../.storybook/router"
import { light, mobile } from "../../../.storybook/scenarios"
import { getPosts } from "@/lib/posts"
import { Route } from "@/routes/blog/$slug"

// A blog post page in each of the shapes posts come in, using real posts

const meta = {
  title: "Pages/Post",
  parameters: { layout: "fullscreen" },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const post = (slug: string): Story => ({
  parameters: page(Route, { params: { slug } }),
})

// The page's own loader, which only reads the slug
const loadPost = Route.options.loader as (context: {
  params: { slug: string }
}) => Promise<ReturnType<typeof Route.useLoaderData>>

/**
 * A post linked to a Bluesky thread (no post has one yet), whose replies show
 * as comments. The thread comes from the story's MSW handler.
 */
const postWithComments = (slug: string): Story => ({
  parameters: page(Route, {
    params: { slug },
    // The real post, as the page loads it, linked to the thread
    loader: async () => {
      const data = await loadPost({ params: { slug } })
      return { ...data, post: { ...data.post, bluesky: blueskyPostUrl } }
    },
  }),
})

/** Plain prose in English. */
export const Text = post("hello-again")

/** Headings, lists, links and code blocks. */
export const WithCode = post("unifi-usg-sky")

/** An old post with a YouTube embed. */
export const WithVideo = post("lisa-mitchell-neopolitan-dreams")

/** An old post with a photo from Flickr. */
export const WithImage = post("autostitch")

/** Spanish, as most of the archive is; the page marks it lang="es". */
export const InSpanish = post(
  "expresiones-regulares-en-javascript-validando-dnis"
)

export const WithComments: Story = {
  ...postWithComments("unifi-usg-sky"),
  beforeEach({ msw }) {
    msw.use(blueskyHandlers.thread(sampleThread))
  },
}

/** A dozen replies, some answered four levels deep. */
export const WithBusyComments: Story = {
  ...postWithComments("unifi-usg-sky"),
  beforeEach({ msw }) {
    msw.use(blueskyHandlers.thread(busyThread))
  },
}

/** Linked to Bluesky, but nobody has replied yet. */
export const WithNoComments: Story = {
  ...postWithComments("unifi-usg-sky"),
  beforeEach({ msw }) {
    msw.use(blueskyHandlers.thread(emptyThread))
  },
}

/** Bluesky is down: the post still shows, with a link to the thread. */
export const CommentsUnavailable: Story = {
  ...postWithComments("unifi-usg-sky"),
  beforeEach({ msw }) {
    msw.use(blueskyHandlers.error())
  },
}

/** The newest post, with no "newer" link. */
export const Newest = post(getPosts()[0]!.slug)

/** The oldest post, with no "older" link. */
export const Oldest = post(getPosts().at(-1)!.slug)

/** A link to a post that doesn't exist shows the 404 page. */
export const NotFound = post("this-post-does-not-exist")

export const Mobile: Story = { ...post("unifi-usg-sky"), ...mobile }

export const LightTheme: Story = { ...post("unifi-usg-sky"), ...light }
