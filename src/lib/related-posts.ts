type Relatable = {
  slug: string
  lang: string
  publishedAt: string
  categories: Array<string>
  tags: Array<string>
}

// A shared tag says more than a shared category: most old posts have no tags,
// and their categories are broad, like "Internet"
const TAG_SCORE = 3
const CATEGORY_SCORE = 1

function overlap(post: Relatable, other: Relatable) {
  const tags = other.tags.filter((tag) => post.tags.includes(tag)).length
  const categories = other.categories.filter((category) =>
    post.categories.includes(category)
  ).length
  return tags * TAG_SCORE + categories * CATEGORY_SCORE
}

const daysBetween = (a: string, b: string) =>
  Math.abs(Date.parse(a) - Date.parse(b)) / 86_400_000

/**
 * The posts sharing the most tags and categories with this one, in its own
 * language first: a reader of an English post wants English posts before
 * closer matches in Spanish. Ties go to those written closest in time.
 */
export function relatedPosts<T extends Relatable>(
  post: T,
  posts: Array<T>,
  { limit = 3, exclude = [] }: { limit?: number; exclude?: Array<string> } = {}
) {
  return posts
    .filter(
      (other) => other.slug !== post.slug && !exclude.includes(other.slug)
    )
    .map((other) => ({ other, score: overlap(post, other) }))
    .filter(({ score }) => score > 0)
    .toSorted(
      (a, b) =>
        Number(b.other.lang === post.lang) -
          Number(a.other.lang === post.lang) ||
        b.score - a.score ||
        daysBetween(a.other.publishedAt, post.publishedAt) -
          daysBetween(b.other.publishedAt, post.publishedAt)
    )
    .slice(0, limit)
    .map(({ other }) => other)
}
