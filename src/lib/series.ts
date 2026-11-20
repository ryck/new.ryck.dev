type Serial = { slug: string; publishedAt: string; series?: string }

/**
 * The series a post belongs to, with its parts oldest first and where this
 * post falls among them. Posts join one by naming it in their frontmatter.
 * `posts` comes newest first, and same-day parts keep that order, reversed,
 * so a series reads the way the blog lists it.
 */
export function seriesOf<T extends Serial>(post: T, posts: Array<T>) {
  if (!post.series) return undefined
  const parts = posts
    .filter((other) => other.series === post.series)
    .toReversed()
    .toSorted((a, b) => a.publishedAt.localeCompare(b.publishedAt))
  const index = parts.findIndex((part) => part.slug === post.slug)
  // A draft isn't among the published parts, but still reads as the next one
  if (index === -1)
    return { name: post.series, parts: [...parts, post], index: parts.length }
  return { name: post.series, parts, index }
}
