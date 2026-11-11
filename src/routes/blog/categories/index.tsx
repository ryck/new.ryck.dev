import { createFileRoute, redirect } from "@tanstack/react-router"

// ryck.dev had a categories index page; categories are now chips on /blog
export const Route = createFileRoute("/blog/categories/")({
  beforeLoad: () => {
    throw redirect({ to: "/blog", statusCode: 301 })
  },
})
