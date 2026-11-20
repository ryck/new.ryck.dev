import type { MDXContent } from "mdx/types"
import { HIDDEN_POST_SLUGS } from "@/content/hidden-posts"
import { onThisDay } from "@/lib/on-this-day"
import type { PostHeading } from "@/lib/mdx/headings"
import { relatedPosts } from "@/lib/related-posts"
import { seriesOf } from "@/lib/series"

type Frontmatter = {
  title: string
  publishedAt: string
  /** When it last changed enough to say so, if ever */
  updatedAt?: string
  lang: "en" | "es"
  categories?: Array<string>
  tags?: Array<string>
  summary?: string
  /** bsky.app link to the post sharing this one; its replies show as comments */
  bluesky?: string
  /** Name of the series it's part of; parts go in date order */
  series?: string
  published?: boolean
  readingTime: number
  wordCount: number
  headings: Array<PostHeading>
}

export type PostMeta = {
  slug: string
  title: string
  publishedAt: string
  updatedAt?: string
  lang: "en" | "es"
  categories: Array<string>
  tags: Array<string>
  summary?: string
  bluesky?: string
  series?: string
  readingTime: number
  wordCount: number
  /** Its h2s and h3s, for a table of contents */
  headings: Array<PostHeading>
}

// Frontmatter only, from its own module per post (see src/lib/mdx/vite-plugin.ts),
// so listing posts never loads their bodies
const frontmatters = import.meta.glob<Frontmatter>("/src/content/posts/*.mdx", {
  eager: true,
  query: "?frontmatter",
  import: "default",
})

// Bodies load on demand, one chunk per post
const contents = import.meta.glob<MDXContent>("/src/content/posts/*.mdx", {
  import: "default",
})

// The rest of the frontmatter, as each compiled post exports it: its excerpt
// (see src/lib/mdx/remark-excerpt.ts) is only needed on its own page
const compiledFrontmatters = import.meta.glob<{ excerpt?: string }>(
  "/src/content/posts/*.mdx",
  { import: "frontmatter" }
)

const slugFromPath = (path: string) =>
  path.slice(path.lastIndexOf("/") + 1, -".mdx".length)

const pathFromSlug = (slug: string) => `/src/content/posts/${slug}.mdx`

// Every post with frontmatter, including drafts and hidden test posts
const allPosts = Object.entries(frontmatters)
  .map(([path, frontmatter]) => ({
    slug: slugFromPath(path),
    title: frontmatter.title,
    publishedAt: frontmatter.publishedAt,
    updatedAt: frontmatter.updatedAt,
    lang: frontmatter.lang,
    categories: frontmatter.categories ?? [],
    tags: (frontmatter.tags ?? []).map(String),
    summary: frontmatter.summary,
    bluesky: frontmatter.bluesky,
    series: frontmatter.series,
    readingTime: frontmatter.readingTime,
    wordCount: frontmatter.wordCount,
    headings: frontmatter.headings,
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

// Bodies already loaded this session, by slug
const loadedContents = new Map<string, MDXContent>()

/** The post's MDX component, loaded on demand. */
export async function loadPostContent(slug: string) {
  const content = await contents[pathFromSlug(slug)]?.()
  if (content) loadedContents.set(slug, content)
  return content
}

/**
 * What the post is about in a sentence or two: its summary, or else how it
 * starts.
 */
export async function getPostDescription(post: PostMeta) {
  if (post.summary) return post.summary
  const compiled = await compiledFrontmatters[pathFromSlug(post.slug)]?.()
  return compiled?.excerpt
}

/** The post's MDX component if it has loaded already (see src/client.tsx). */
export function getLoadedPostContent(slug: string) {
  return loadedContents.get(slug)
}

/** Newer and older neighbours of a post, in date order. */
export function getAdjacentPosts(slug: string) {
  const index = posts.findIndex((post) => post.slug === slug)
  return {
    newer: index > 0 ? posts[index - 1] : undefined,
    older: index >= 0 ? posts[index + 1] : undefined,
  }
}

/** Any published post but the given one. */
export function getRandomPost(except?: string) {
  const others = posts.filter((post) => post.slug !== except)
  return others[Math.floor(Math.random() * others.length)]
}

/**
 * Posts from this date in earlier years, newest first, or else from the week
 * around it.
 */
export const getPostsOnThisDay = (today: string) => onThisDay(posts, today)

/** Up to three posts on the same subjects, leaving out the given slugs. */
export function getRelatedPosts(slug: string, exclude: Array<string> = []) {
  const post = posts.find((candidate) => candidate.slug === slug)
  return post ? relatedPosts(post, posts, { exclude }) : []
}

/** The series a post is part of, if any, with its published parts. */
export function getSeries(post: PostMeta) {
  return seriesOf(post, posts)
}

// Each published part's place in its series, worked out once for the lists
const seriesPlaces = new Map(
  posts.flatMap((post) => {
    const series = seriesOf(post, posts)
    return series
      ? [
          [
            post.slug,
            {
              name: series.name,
              part: series.index + 1,
              parts: series.parts.length,
            },
          ] as const,
        ]
      : []
  })
)

/** Where a published post falls in its series, if it's in one. */
export function getSeriesPlace(slug: string) {
  return seriesPlaces.get(slug)
}

/** When the post was updated, if that was after the day it came out. */
export const postUpdatedAt = (post: PostMeta) =>
  post.updatedAt && post.updatedAt > post.publishedAt
    ? post.updatedAt
    : undefined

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

/** Totals for the stats page. */
export function getBlogStats() {
  const oldest = posts.at(-1)
  const [topCategory] = getCategories()
  return {
    posts: posts.length,
    words: posts.reduce((sum, post) => sum + post.wordCount, 0),
    readingMinutes: posts.reduce((sum, post) => sum + post.readingTime, 0),
    since: oldest ? Number(postYear(oldest)) : undefined,
    topCategory,
  }
}

// Words in an old or mistyped URL that say nothing about which post it meant
const ignoredWords = new Set(
  "blog www html htm php index category categories tag tags page post posts the and for with".split(
    " "
  )
)

/** Lowercase words without accents, minus numbers and filler. */
function words(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(
      (word) =>
        word.length >= 3 && !/^\d+$/.test(word) && !ignoredWords.has(word)
    )
}

/**
 * Posts sharing the most words with a URL path, best match first, and the
 * path's words that they matched on, in the path's order.
 */
export function suggestPosts(path: string, limit = 3) {
  let decoded = path
  try {
    decoded = decodeURIComponent(path)
  } catch {
    // Malformed escapes; the raw path still has words in it
  }
  const wanted = new Set(words(decoded))

  const suggestions = posts
    .map((post) => {
      const matched = new Set(
        [...words(post.slug), ...words(post.title)].filter((word) =>
          wanted.has(word)
        )
      )
      return { post, matched }
    })
    .filter(({ matched }) => matched.size > 0)
    // Stable sort, so equal scores stay newest first
    .toSorted((a, b) => b.matched.size - a.matched.size)
    .slice(0, limit)

  const matched = new Set(
    suggestions.flatMap((suggestion) => [...suggestion.matched])
  )
  return {
    posts: suggestions.map(({ post }) => post),
    words: [...wanted].filter((word) => matched.has(word)),
  }
}
