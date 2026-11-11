import { createFileRoute, redirect } from "@tanstack/react-router"

// ryck.dev had a page per category; they're now a filter on /blog
export const Route = createFileRoute("/blog/categories/$category")({
  beforeLoad: ({ params }) => {
    throw redirect({
      to: "/blog",
      search: { category: params.category },
      statusCode: 301,
    })
  },
})
