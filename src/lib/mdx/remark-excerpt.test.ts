import { fromMarkdown } from "mdast-util-from-markdown"
import { describe, expect, it } from "vitest"
import { postExcerpt } from "@/lib/mdx/remark-excerpt"

const excerpt = (markdown: string) => postExcerpt(fromMarkdown(markdown))

describe("postExcerpt", () => {
  it("is the opening paragraph as plain text", () => {
    expect(excerpt("# Title\n\nHello, *this* is [my blog](/).")).toBe(
      "Hello, this is my blog."
    )
  })

  it("joins short paragraphs and skips images", () => {
    expect(excerpt("Hi!\n\n![A photo](/a.jpg)\n\nI'm back.")).toBe(
      "Hi! I'm back."
    )
  })

  it("cuts long text at a word, with an ellipsis", () => {
    const text = excerpt(`${"word ".repeat(50)}end`)
    expect(text?.length).toBeLessThanOrEqual(160)
    expect(text).toMatch(/word…$/)
  })

  it("is undefined without any text", () => {
    expect(excerpt("![Only a photo](/a.jpg)")).toBeUndefined()
  })
})
