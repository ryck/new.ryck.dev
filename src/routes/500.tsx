import { createFileRoute } from "@tanstack/react-router"

// Always fails, to check the 500 page in production
export const Route = createFileRoute("/500")({
  head: () => ({ meta: [{ name: "robots", content: "noindex" }] }),
  loader: () => {
    throw new Error("This page always fails, to test the error page.")
  },
  component: () => null,
})
