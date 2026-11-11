import readingTime from "reading-time"
import type { Root } from "mdast"
import type { VFile } from "vfile"

/**
 * Adds `readingTime` (whole minutes) to a post's YAML frontmatter, so it's
 * exported with the rest of the frontmatter and listings never need the body.
 * Runs after remark-frontmatter and before remark-mdx-frontmatter.
 */
export function remarkReadingTime() {
  return (tree: Root, file: VFile) => {
    const minutes = Math.max(
      1,
      Math.ceil(readingTime(String(file.value)).minutes)
    )
    const yaml = tree.children.find((node) => node.type === "yaml")
    if (yaml) {
      yaml.value = `${yaml.value}\nreadingTime: ${minutes}`
    } else {
      tree.children.unshift({ type: "yaml", value: `readingTime: ${minutes}` })
    }
  }
}
