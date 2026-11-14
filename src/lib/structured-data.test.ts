import { describe, expect, it } from "vitest"
import type { PostMeta } from "@/lib/posts"
import { postJsonLd, siteJsonLd } from "@/lib/structured-data"

/** The JSON-LD object inside a head() meta entry. */
const data = (entry: unknown) =>
  (entry as { "script:ld+json": Record<string, unknown> })["script:ld+json"]

describe("siteJsonLd", () => {
  it("lists profiles but not email or the feed", () => {
    const [, person] = data(siteJsonLd())["@graph"] as Array<{
      sameAs?: Array<string>
    }>
    expect(person?.sameAs).toContain("https://github.com/ryck")
    expect(person?.sameAs?.every((url) => url.startsWith("https://"))).toBe(
      true
    )
  })
})

describe("postJsonLd", () => {
  it("dates the post with a time zone and links it to the site", () => {
    const post = {
      slug: "hello-again",
      title: "Hello! (Again)",
      publishedAt: "2021-07-01",
      lang: "en",
      categories: ["Personal"],
    } as PostMeta
    expect(data(postJsonLd(post, "https://ryck.dev/og"))).toMatchObject({
      "@type": "BlogPosting",
      url: "https://ryck.dev/blog/hello-again",
      datePublished: "2021-07-01T00:00:00+01:00",
      author: { "@id": "https://ryck.dev/#person" },
      isPartOf: { "@id": "https://ryck.dev/#website" },
    })
  })
})
