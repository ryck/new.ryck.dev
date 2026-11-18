import { describe, expect, it } from "vitest"
import { onThisDay } from "@/lib/on-this-day"

const posts = [
  "2025-11-18",
  "2008-12-30",
  "2007-11-18",
  "2007-11-16",
  "2006-11-25",
  "2005-01-02",
].map((publishedAt) => ({ publishedAt }))

const dates = (result: ReturnType<typeof onThisDay>) =>
  result.posts.map((post) => post.publishedAt)

describe("onThisDay", () => {
  it("finds the same day in earlier years, leaving out this year", () => {
    const result = onThisDay(posts, "2026-11-18")
    expect(result.range).toBe("day")
    expect(dates(result)).toEqual(["2025-11-18", "2007-11-18"])
    expect(dates(onThisDay(posts, "2025-11-18"))).toEqual(["2007-11-18"])
  })

  it("falls back to three days either side", () => {
    const result = onThisDay(posts, "2026-11-19")
    expect(result.range).toBe("week")
    expect(dates(result)).toEqual(["2025-11-18", "2007-11-18", "2007-11-16"])
  })

  it("wraps the week round the new year", () => {
    expect(dates(onThisDay(posts, "2027-01-01"))).toEqual([
      "2008-12-30",
      "2005-01-02",
    ])
  })

  it("is empty when nothing is close", () => {
    expect(onThisDay(posts, "2026-06-01").posts).toEqual([])
  })
})
