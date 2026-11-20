import { readFileSync, readdirSync } from "node:fs"
import path from "node:path"
import { HIDDEN_POST_SLUGS } from "../../content/hidden-posts.ts"

const POSTS_DIR = "src/content/posts"

/**
 * Published posts' slugs and dates, read straight from the MDX files. For build
 * tooling (the sitemap); the app itself uses src/lib/posts.ts.
 */
export function readPublishedPosts() {
  return readdirSync(POSTS_DIR)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => {
      const source = readFileSync(path.join(POSTS_DIR, file), "utf8")
      const frontmatter = source.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? ""
      return {
        slug: file.slice(0, -".mdx".length),
        publishedAt: frontmatter.match(/^publishedAt:\s*['"]?([\d-]+)/m)?.[1],
        updatedAt: frontmatter.match(/^updatedAt:\s*['"]?([\d-]+)/m)?.[1],
        published: !/^published:\s*false\b/m.test(frontmatter),
      }
    })
    .filter(({ slug, published }) => published && !HIDDEN_POST_SLUGS.has(slug))
}
