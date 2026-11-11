import readingTime from "reading-time"
import type { Root } from "mdast"
import type { VFile } from "vfile"

/**
 * Adds `readingTime` (whole minutes) and `wordCount` to a post's YAML frontmatter, so they're
 * exported with the rest of the frontmatter and listings never need the body.
 * Runs after remark-frontmatter and before remark-mdx-frontmatter.
 */
export function remarkReadingTime() {
  return (tree: Root, file: VFile) => {
    const stats = readingTime(String(file.value))
    const minutes = Math.max(1, Math.ceil(stats.minutes))
    const fields = `readingTime: ${minutes}\nwordCount: ${stats.words}`
    const yaml = tree.children.find((node) => node.type === "yaml")
    if (yaml) {
      yaml.value = `${yaml.value}\n${fields}`
    } else {
      tree.children.unshift({ type: "yaml", value: fields })
    }
  }
}
