import { createFileRoute, redirect } from "@tanstack/react-router"
import { getRandomPost } from "@/lib/posts"

type RandomSearch = { from?: string }

// Sends you to a different post each time. Picked when the link is followed, in
// the browser or on the server, as posts are prerendered and cached
export const Route = createFileRoute("/blog/random")({
  validateSearch: (search: Record<string, unknown>): RandomSearch => ({
    from:
      typeof search.from === "string" && search.from ? search.from : undefined,
  }),
  beforeLoad: ({ search }) => {
    const post = getRandomPost(search.from)
    if (!post) throw redirect({ to: "/blog", statusCode: 302 })
    throw redirect({
      to: "/blog/$slug",
      params: { slug: post.slug },
      statusCode: 302,
    })
  },
})
