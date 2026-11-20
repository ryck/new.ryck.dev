import { describe, expect, it } from "vitest"
import { seriesOf } from "@/lib/series"

const post = (slug: string, publishedAt: string, series?: string) => ({
  slug,
  publishedAt,
  series,
})

const slugs = (posts: Array<{ slug: string }>) => posts.map(({ slug }) => slug)

describe("seriesOf", () => {
  const posts = [
    post("third", "2026-12-01", "Web"),
    post("other", "2026-11-25"),
    post("second", "2026-11-20", "Web"),
    post("first", "2026-11-14", "Web"),
    post("elsewhere", "2026-11-10", "Other"),
  ]

  it("lists the series' parts oldest first, with the post's place", () => {
    const series = seriesOf(posts[2], posts)
    expect(series?.name).toBe("Web")
    expect(slugs(series?.parts ?? [])).toEqual(["first", "second", "third"])
    expect(series?.index).toBe(1)
  })

  it("keeps same-day parts in the blog's order", () => {
    const sameDay = [
      post("later", "2026-11-20", "Web"),
      post("earlier", "2026-11-20", "Web"),
    ]
    expect(slugs(seriesOf(sameDay[0], sameDay)?.parts ?? [])).toEqual([
      "earlier",
      "later",
    ])
  })

  it("is undefined for a post outside any series", () => {
    expect(seriesOf(posts[1], posts)).toBeUndefined()
  })

  it("puts an unpublished part last", () => {
    const draft = post("draft", "2027-01-01", "Web")
    const series = seriesOf(draft, posts)
    expect(slugs(series?.parts ?? [])).toEqual([
      "first",
      "second",
      "third",
      "draft",
    ])
    expect(series?.index).toBe(3)
  })
})
