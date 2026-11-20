import { createFileRoute } from "@tanstack/react-router"
import { Feed } from "feed"
import { site } from "@/content/site"
import { postFeedHtml } from "@/lib/feed-content"
import { getPosts } from "@/lib/posts"

// The newest posts carry their full text; older ones just their summary, or
// the feed would be every post ever written
const FULL_TEXT_POSTS = 20

// Same URL as ryck.dev's feed, so existing subscribers keep working
export const Route = createFileRoute("/rss")({
  server: {
    handlers: {
      GET: async () => {
        const posts = getPosts()
        const feed = new Feed({
          title: site.name,
          description: site.description,
          id: `${site.url}/`,
          link: `${site.url}/`,
          language: "en",
          favicon: `${site.url}/favicon.ico`,
          copyright: `All rights reserved ${new Date().getFullYear()}, ${site.name}`,
          updated: posts[0] ? new Date(posts[0].publishedAt) : undefined,
          feedLinks: { rss: `${site.url}/rss` },
          author: { name: site.name, link: site.url },
        })

        const bodies = await Promise.all(
          posts.slice(0, FULL_TEXT_POSTS).map((post) => postFeedHtml(post.slug))
        )

        for (const [index, post] of posts.entries()) {
          const url = `${site.url}/blog/${post.slug}`
          feed.addItem({
            title: post.title,
            id: url,
            link: url,
            description: post.summary,
            content: bodies[index],
            date: new Date(post.publishedAt),
            category: post.categories.map((name) => ({ name })),
          })
        }

        // Opened in a browser, the feed shows as a page (see public/rss.js).
        // Feed readers skip the script, as it's in another namespace
        const xml = feed
          .rss2()
          .replace(
            "?>",
            '?>\n<?xml-stylesheet type="text/css" href="/rss.css"?>'
          )
          .replace(
            "</channel>",
            '    <script xmlns="http://www.w3.org/1999/xhtml" src="/rss.js"></script>\n    </channel>'
          )

        return new Response(xml, {
          headers: {
            // Firefox downloads application/rss+xml instead of showing it;
            // feed readers accept either
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control":
              "public, s-maxage=3600, stale-while-revalidate=86400",
          },
        })
      },
    },
  },
})
