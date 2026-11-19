import { describe, expect, it } from "vitest"
import { postHeadings } from "@/lib/mdx/headings"

describe("postHeadings", () => {
  it("lists h2s and h3s with the ids rehype-slug gives them", () => {
    const source = [
      "---",
      "title: A post",
      "---",
      "",
      "# Title",
      "## [Python para todos](http://mundogeek.net/)",
      "### ¿Qué es _esto_?",
      "#### Too deep",
      "## Notes",
      "## Notes",
      "```md",
      "## Not a heading",
      "```",
    ].join("\n")
    expect(postHeadings(source)).toEqual([
      { id: "python-para-todos", title: "Python para todos", depth: 2 },
      { id: "qué-es-esto", title: "¿Qué es esto?", depth: 3 },
      { id: "notes", title: "Notes", depth: 2 },
      { id: "notes-1", title: "Notes", depth: 2 },
    ])
  })

  it("doesn't read the frontmatter's closing line as a heading", () => {
    expect(postHeadings("---\ntitle: Hi\n---\n\nJust text.")).toEqual([])
  })
})
