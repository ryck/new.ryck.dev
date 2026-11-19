import GithubSlugger from "github-slugger"
import type { Nodes } from "mdast"
import { fromMarkdown } from "mdast-util-from-markdown"
import { toString } from "mdast-util-to-string"

export type PostHeading = {
  id: string
  title: string
  /** 2 or 3: the levels a table of contents lists */
  depth: number
}

/**
 * A post's h2 and h3 headings, with the ids rehype-slug gives them on the page.
 * Every level is slugged in order, as rehype-slug does, so repeated titles get
 * the same "-1" and "-2" suffixes.
 */
export function postHeadings(source: string): Array<PostHeading> {
  // Without its frontmatter, whose closing "---" would read as a heading
  const body = source.replace(/^---\r?\n[\s\S]*?\r?\n---(\r?\n|$)/, "")
  const slugger = new GithubSlugger()
  const headings: Array<PostHeading> = []
  const walk = (node: Nodes) => {
    if (node.type === "heading") {
      // Images add nothing to the slug: rehype-slug reads the rendered text
      const title = toString(node, { includeImageAlt: false })
      const id = slugger.slug(title)
      if (node.depth === 2 || node.depth === 3) {
        headings.push({ id, title, depth: node.depth })
      }
    } else if ("children" in node) {
      node.children.forEach(walk)
    }
  }
  walk(fromMarkdown(body))
  return headings
}
