import { Suspense, lazy } from "react"
import { Link, createFileRoute, notFound } from "@tanstack/react-router"
import { cn } from "cn"
import type { MDXContent } from "mdx/types"
import { BlueskyComments } from "@/components/bluesky-comments"
import { mdxComponents } from "@/components/mdx/mdx-components"
import { Badge } from "@/components/ui/badge"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { site } from "@/content/site"
import { formatDate } from "@/lib/dates"
import {
  getAdjacentPosts,
  getLoadedPostContent,
  getPost,
  loadPostContent,
} from "@/lib/posts"
import type { PostMeta } from "@/lib/posts"
import { ogImageMeta } from "@/lib/og"
import { postJsonLd } from "@/lib/structured-data"

// One component per post, kept for the session so its identity never changes.
// The loader stores the loaded module, so client navigation renders it at once.
// On first load the loader doesn't run in the browser, but src/client.tsx loads
// the body before hydrating; the lazy wrapper is only a fallback for that.
const postComponents = new Map<string, MDXContent>()

function getPostComponent(slug: string) {
  let component = postComponents.get(slug)
  if (!component) {
    component =
      getLoadedPostContent(slug) ??
      (lazy(async () => ({
        default: (await loadPostContent(slug))!,
      })) as MDXContent)
    postComponents.set(slug, component)
  }
  return component
}

function PostContent({ slug }: { slug: string }) {
  const Content = getPostComponent(slug)
  // oxlint-disable-next-line react/static-components -- cached per slug above, so its identity is stable
  return <Content components={mdxComponents} />
}

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const post = getPost(params.slug)
    if (!post) throw notFound()
    const content = await loadPostContent(post.slug)
    if (content && !postComponents.has(post.slug)) {
      postComponents.set(post.slug, content)
    }
    return { post, ...getAdjacentPosts(post.slug) }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}
    const { post } = loaderData
    const url = `${site.url}/blog/${post.slug}`
    const description = post.summary ?? `${post.title}, a post by ${site.name}.`
    const share = ogImageMeta({
      title: post.title,
      description: post.summary,
      meta: `${formatDate(post.publishedAt, "full")} · ${post.readingTime} min read`,
    })
    return {
      meta: [
        { title: `${post.title} - ${site.brand}` },
        { name: "description", content: description },
        { property: "og:type", content: "article" },
        { property: "og:title", content: post.title },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
        ...share,
        { property: "article:published_time", content: post.publishedAt },
        ...post.categories.map((category) => ({
          property: "article:tag",
          content: category,
        })),
        postJsonLd(post, share[0].content),
      ],
      links: [{ rel: "canonical", href: url }],
    }
  },
  headers: () => ({
    "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
  }),
  component: Post,
})

function Post() {
  const { post, newer, older } = Route.useLoaderData()
  const [category] = post.categories

  return (
    <>
      <div aria-hidden="true" className="reading-progress" />
      <main className="mx-auto flex max-w-page flex-col px-6 pb-24">
        <article lang={post.lang}>
          <header className="flex flex-col gap-4 border-b pt-14 pb-8">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink render={<Link to="/blog" />}>
                    Blog
                  </BreadcrumbLink>
                </BreadcrumbItem>
                {category && (
                  <>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbLink
                        render={<Link to="/blog" search={{ category }} />}
                      >
                        {category}
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                  </>
                )}
              </BreadcrumbList>
            </Breadcrumb>
            <h1 className="text-4xl font-semibold tracking-tight text-balance">
              {post.title}
            </h1>
            {post.summary && (
              <p className="text-lg text-muted-foreground">{post.summary}</p>
            )}
            <div
              lang="en"
              className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground"
            >
              <span className="font-mono text-xs">
                <time dateTime={post.publishedAt}>
                  {formatDate(post.publishedAt, "full")}
                </time>{" "}
                · {post.readingTime} min read
              </span>
              <span className="flex flex-wrap gap-1.5">
                {post.categories.map((name) => (
                  <Badge
                    key={name}
                    variant="secondary"
                    render={<Link to="/blog" search={{ category: name }} />}
                  >
                    {name}
                  </Badge>
                ))}
              </span>
            </div>
          </header>

          <div className="typeset typeset-post pt-2">
            <Suspense>
              <PostContent slug={post.slug} />
            </Suspense>
          </div>
        </article>

        {post.bluesky && <BlueskyComments key={post.slug} url={post.bluesky} />}

        {(newer || older) && (
          <nav
            aria-label="More posts"
            className="mt-14 grid gap-3 border-t pt-6 sm:grid-cols-2"
          >
            {older ? <AdjacentPost post={older} label="← Older" /> : <span />}
            {newer && <AdjacentPost post={newer} label="Newer →" alignEnd />}
          </nav>
        )}
      </main>
    </>
  )
}

function AdjacentPost({
  post,
  label,
  alignEnd = false,
}: {
  post: PostMeta
  label: string
  alignEnd?: boolean
}) {
  return (
    <Link
      to="/blog/$slug"
      params={{ slug: post.slug }}
      className={cn(
        "flex flex-col gap-1 rounded-xl border p-4 transition-colors hover:bg-muted",
        alignEnd && "text-end"
      )}
    >
      <span className="text-xs text-muted-foreground">{label}</span>
      <span lang={post.lang} className="font-medium">
        {post.title}
      </span>
    </Link>
  )
}
