import { describe, expect, it } from "vitest"
import { relatedPosts } from "@/lib/related-posts"

const post = (
  slug: string,
  publishedAt: string,
  { lang = "es", categories = ["Internet"], tags = [] as Array<string> } = {}
) => ({ slug, publishedAt, lang, categories, tags })

const slugs = (posts: Array<{ slug: string }>) => posts.map(({ slug }) => slug)

describe("relatedPosts", () => {
  const current = post("current", "2006-06-01", {
    categories: ["Internet", "Apple"],
    tags: ["ipod"],
  })

  it("ranks shared tags above shared categories", () => {
    const posts = [
      current,
      post("both-categories", "2006-06-02", {
        categories: ["Internet", "Apple"],
      }),
      post("same-tag", "2009-01-01", { categories: ["Music"], tags: ["ipod"] }),
    ]
    expect(slugs(relatedPosts(current, posts))).toEqual([
      "same-tag",
      "both-categories",
    ])
  })

  it("prefers the same language, then the nearest date", () => {
    const posts = [
      current,
      post("far", "2004-01-01"),
      post("near-english", "2006-06-02", { lang: "en" }),
      post("near", "2006-07-01"),
    ]
    expect(slugs(relatedPosts(current, posts))).toEqual([
      "near",
      "far",
      "near-english",
    ])
  })

  it("puts its own language before better matches in another", () => {
    const posts = [
      current,
      post("english-tag-match", "2006-06-02", { lang: "en", tags: ["ipod"] }),
      post("spanish-category", "2001-01-01"),
    ]
    expect(slugs(relatedPosts(current, posts))).toEqual([
      "spanish-category",
      "english-tag-match",
    ])
  })

  it("leaves out itself, excluded posts and posts with nothing in common", () => {
    const posts = [
      current,
      post("older", "2006-05-31"),
      post("unrelated", "2006-06-01", { categories: ["Personal"] }),
      post("related", "2006-05-01"),
    ]
    expect(slugs(relatedPosts(current, posts, { exclude: ["older"] }))).toEqual(
      ["related"]
    )
  })

  it("returns at most the limit", () => {
    const posts = [
      current,
      ...["a", "b", "c", "d"].map((slug) => post(slug, "2006-01-01")),
    ]
    expect(relatedPosts(current, posts, { limit: 2 })).toHaveLength(2)
  })
})
