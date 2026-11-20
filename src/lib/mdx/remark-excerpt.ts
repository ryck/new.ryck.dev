import type { Root } from "mdast"
import { toString } from "mdast-util-to-string"

// About what search results show of a description
const EXCERPT_LENGTH = 160

/**
 * The opening of a post as plain text, for posts without a summary: its first
 * paragraphs, cut at a word to fit a meta description.
 */
export function postExcerpt(tree: Root) {
  let text = ""
  for (const node of tree.children) {
    if (text.length >= EXCERPT_LENGTH) break
    if (node.type !== "paragraph") continue
    const paragraph = toString(node, { includeImageAlt: false })
      .replace(/\s+/g, " ")
      .trim()
    if (paragraph) text = text ? `${text} ${paragraph}` : paragraph
  }
  if (text.length <= EXCERPT_LENGTH) return text || undefined
  const cut = text.slice(0, EXCERPT_LENGTH - 1)
  const end = cut.lastIndexOf(" ")
  return `${(end > 0 ? cut.slice(0, end) : cut).replace(/[\s,;:.–—-]+$/, "")}…`
}

/**
 * Adds `excerpt` to a post's YAML frontmatter, so the compiled post exports
 * it. Only the post's own module has it: listings never load it.
 * Runs after remark-frontmatter and before remark-mdx-frontmatter.
 */
export function remarkExcerpt() {
  return (tree: Root) => {
    const excerpt = postExcerpt(tree)
    if (!excerpt) return
    const yaml = tree.children.find((node) => node.type === "yaml")
    // JSON strings are valid YAML, quotes and all
    const field = `excerpt: ${JSON.stringify(excerpt)}`
    if (yaml) {
      yaml.value = `${yaml.value}\n${field}`
    } else {
      tree.children.unshift({ type: "yaml", value: field })
    }
  }
}
