import { StrictMode, startTransition } from "react"
import { hydrateRoot } from "react-dom/client"
import { StartClient } from "@tanstack/react-start/client"
import { loadPostContent } from "@/lib/posts"

// Start's default client entry, plus one step before hydrating: on a blog
// post, load its body first. Otherwise the body suspends while hydrating, and
// any update in the meantime (like the shortcut labels switching to Ctrl)
// swaps the server HTML for an empty fallback, so the page jumps
async function loadPostBeforeHydrating() {
  const slug = /^\/blog\/([^/]+)\/?$/.exec(location.pathname)?.[1]
  if (slug) await loadPostContent(decodeURIComponent(slug)).catch(() => {})
}

void loadPostBeforeHydrating().finally(() => {
  startTransition(() => {
    hydrateRoot(
      document,
      <StrictMode>
        <StartClient />
      </StrictMode>
    )
  })
})
