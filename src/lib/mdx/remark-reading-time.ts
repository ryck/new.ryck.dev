import readingTime from "reading-time"
import type { Root } from "mdast"
import type { VFile } from "vfile"

/** Whole minutes to read a post's source, and its word count. */
export function readingStats(source: string) {
  const stats = readingTime(source)
  return {
    readingTime: Math.max(1, Math.ceil(stats.minutes)),
    wordCount: stats.words,
  }
}

/**
 * Adds `readingTime` (whole minutes) and `wordCount` to a post's YAML frontmatter, so they're
 * exported with the rest of the frontmatter and listings never need the body.
 * Runs after remark-frontmatter and before remark-mdx-frontmatter.
 */
export function remarkReadingTime() {
  return (tree: Root, file: VFile) => {
    const { readingTime: minutes, wordCount } = readingStats(String(file.value))
    const fields = `readingTime: ${minutes}\nwordCount: ${wordCount}`
    const yaml = tree.children.find((node) => node.type === "yaml")
    if (yaml) {
      yaml.value = `${yaml.value}\n${fields}`
    } else {
      tree.children.unshift({ type: "yaml", value: fields })
    }
  }
}
