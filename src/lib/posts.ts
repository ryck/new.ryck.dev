import type { MDXContent } from "mdx/types"
import { HIDDEN_POST_SLUGS } from "@/content/hidden-posts"

type Frontmatter = {
  title: string
  publishedAt: string
  lang: "en" | "es"
  categories?: Array<string>
  tags?: Array<string>
  summary?: string
  published?: boolean
  readingTime: number
  wordCount: number
}

export type PostMeta = {
  slug: string
  title: string
  publishedAt: string
  lang: "en" | "es"
  categories: Array<string>
  tags: Array<string>
  summary?: string
  readingTime: number
  wordCount: number
}

// Frontmatter only: the post bodies are tree-shaken out of anything that just lists posts
const frontmatters = import.meta.glob<Frontmatter>("/src/content/posts/*.mdx", {
  eager: true,
  import: "frontmatter",
})

// Bodies load on demand, one chunk per post
const contents = import.meta.glob<MDXContent>("/src/content/posts/*.mdx", {
  import: "default",
})

const slugFromPath = (path: string) =>
  path.slice(path.lastIndexOf("/") + 1, -".mdx".length)

const pathFromSlug = (slug: string) => `/src/content/posts/${slug}.mdx`

// Every post with frontmatter, including drafts and hidden test posts
const allPosts = Object.entries(frontmatters)
  .map(([path, frontmatter]) => ({
    slug: slugFromPath(path),
    title: frontmatter.title,
    publishedAt: frontmatter.publishedAt,
    lang: frontmatter.lang,
    categories: frontmatter.categories ?? [],
    tags: (frontmatter.tags ?? []).map(String),
    summary: frontmatter.summary,
    readingTime: frontmatter.readingTime,
    wordCount: frontmatter.wordCount,
    published: frontmatter.published,
  }))
  .map(({ published, ...post }) => ({
    post: post satisfies PostMeta,
    listed: published !== false && !HIDDEN_POST_SLUGS.has(post.slug),
  }))

const posts: Array<PostMeta> = allPosts
  .filter(({ listed }) => listed)
  .map(({ post }) => post)
  .toSorted((a, b) => b.publishedAt.localeCompare(a.publishedAt))

/** All published posts, newest first. */
export function getPosts() {
  return posts
}

/**
 * A published post by slug. In development, drafts and hidden test posts open
 * by URL too, though they're still left out of every list.
 */
export function getPost(slug: string) {
  const candidates = import.meta.env.DEV
    ? allPosts.map(({ post }) => post)
    : posts
  return candidates.find((post) => post.slug === slug)
}

/** The post's MDX component, loaded on demand. */
export function loadPostContent(slug: string) {
  return contents[pathFromSlug(slug)]?.()
}

/** Newer and older neighbours of a post, in date order. */
export function getAdjacentPosts(slug: string) {
  const index = posts.findIndex((post) => post.slug === slug)
  return {
    newer: index > 0 ? posts[index - 1] : undefined,
    older: index >= 0 ? posts[index + 1] : undefined,
  }
}

export const postYear = (post: PostMeta) => post.publishedAt.slice(0, 4)

/** Categories with post counts, most used first. */
export function getCategories() {
  const counts = new Map<string, number>()
  for (const post of posts) {
    for (const category of post.categories) {
      counts.set(category, (counts.get(category) ?? 0) + 1)
    }
  }
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .toSorted((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

/** Years with post counts, newest first. */
export function getYearCounts() {
  const counts = new Map<string, number>()
  for (const post of posts) {
    const year = postYear(post)
    counts.set(year, (counts.get(year) ?? 0) + 1)
  }
  return [...counts].map(([year, count]) => ({ year, count }))
}

/** Totals for the stats page, with posts per year up to the given one. */
export function getBlogStats(now: Date) {
  const oldest = posts.at(-1)
  const [topCategory] = getCategories()
  const counts = new Map(
    getYearCounts().map(({ year, count }) => [Number(year), count])
  )
  const since = oldest ? Number(postYear(oldest)) : undefined
  // Every year since the first post, quiet ones included
  const perYear = since
    ? Array.from({ length: now.getUTCFullYear() - since + 1 }, (_, index) => ({
        year: since + index,
        posts: counts.get(since + index) ?? 0,
      }))
    : []
  return {
    posts: posts.length,
    words: posts.reduce((sum, post) => sum + post.wordCount, 0),
    readingMinutes: posts.reduce((sum, post) => sum + post.readingTime, 0),
    since,
    topCategory,
    perYear,
  }
}
