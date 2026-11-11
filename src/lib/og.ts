import { site } from "@/content/site"

/** Absolute URL of a generated share image (see src/routes/og.tsx). */
export function ogImageUrl({
  title,
  description,
  meta,
}: { title?: string; description?: string; meta?: string } = {}) {
  const params = new URLSearchParams()
  if (title) params.set("title", title)
  if (description) params.set("description", description)
  if (meta) params.set("meta", meta)
  const query = params.toString()
  return `${site.url}/og${query ? `?${query}` : ""}`
}

/** og:image and twitter:image tags for a page's head(). */
export function ogImageMeta(options?: Parameters<typeof ogImageUrl>[0]) {
  const url = ogImageUrl(options)
  return [
    { property: "og:image", content: url },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { name: "twitter:image", content: url },
  ]
}
