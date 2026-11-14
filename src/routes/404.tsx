import { createFileRoute, notFound } from "@tanstack/react-router"

// Never found, to check the 404 page in production. No noindex needed: search
// engines skip pages that return a 404
export const Route = createFileRoute("/404")({
  loader: () => {
    throw notFound()
  },
  component: () => null,
})
