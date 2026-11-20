import { describe, expect, it } from "vitest"
import type { PostMeta } from "@/lib/posts"
import {
  blogJsonLd,
  postBreadcrumbJsonLd,
  postJsonLd,
  siteJsonLd,
} from "@/lib/structured-data"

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

const post = {
  slug: "hello-again",
  title: "Hello! (Again)",
  publishedAt: "2021-07-01",
  lang: "en",
  categories: ["Personal"],
  tags: ["london", "personal"],
} as PostMeta

describe("blogJsonLd", () => {
  it("lists each post by @id, with the blog's languages", () => {
    const spanish: PostMeta = { ...post, slug: "hola", lang: "es" }
    expect(data(blogJsonLd([post, spanish, post]))).toMatchObject({
      "@type": "Blog",
      "@id": "https://ryck.dev/blog#blog",
      inLanguage: ["en", "es"],
      blogPost: [
        { "@id": "https://ryck.dev/blog/hello-again#post" },
        { "@id": "https://ryck.dev/blog/hola#post" },
        { "@id": "https://ryck.dev/blog/hello-again#post" },
      ],
    })
  })

  it("lists only the latest posts, but every language", () => {
    const spanish: PostMeta = { ...post, lang: "es" }
    const blog = data(blogJsonLd([post, post, spanish], 2))
    expect(blog.blogPost).toHaveLength(2)
    expect(blog.inLanguage).toEqual(["en", "es"])
  })
})

describe("postJsonLd", () => {
  it("dates the post with a time zone and links it to the blog", () => {
    expect(data(postJsonLd(post, "https://ryck.dev/og"))).toMatchObject({
      "@type": "BlogPosting",
      url: "https://ryck.dev/blog/hello-again",
      datePublished: "2021-07-01T00:00:00+01:00",
      dateModified: "2021-07-01T00:00:00+01:00",
      author: { "@id": "https://ryck.dev/#person" },
      isPartOf: [{ "@id": "https://ryck.dev/blog#blog" }],
    })
  })

  it("says when an updated post last changed", () => {
    const updated = { ...post, updatedAt: "2026-01-15" }
    expect(data(postJsonLd(updated, "")).dateModified).toBe(
      "2026-01-15T00:00:00+00:00"
    )
  })

  it("names the series and the post's place in it", () => {
    const json = data(postJsonLd(post, "", { name: "Web", index: 1 }))
    expect(json.isPartOf).toEqual([
      { "@id": "https://ryck.dev/blog#blog" },
      { "@type": "CreativeWorkSeries", name: "Web" },
    ])
    expect(json.position).toBe(2)
  })

  it("uses categories and tags as keywords, once each", () => {
    expect(data(postJsonLd(post, "")).keywords).toEqual([
      "Personal",
      "london",
      "personal",
    ])
  })
})

describe("postBreadcrumbJsonLd", () => {
  it("goes home, blog, post", () => {
    const crumbs = data(postBreadcrumbJsonLd(post)).itemListElement
    expect(crumbs).toMatchObject([
      { position: 1, item: "https://ryck.dev" },
      { position: 2, name: "Blog", item: "https://ryck.dev/blog" },
      { position: 3, name: "Hello! (Again)" },
    ])
  })
})
