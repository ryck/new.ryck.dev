import { Suspense, lazy, useEffect, useRef, useState } from "react"
import {
  Link,
  createFileRoute,
  notFound,
  useNavigate,
} from "@tanstack/react-router"
import { useAppHotkeys, useHotkey } from "@tanstack/react-hotkeys"
import { cn } from "cn"
import { HistoryIcon, ShuffleIcon } from "lucide-react"
import type { MDXContent } from "mdx/types"
import { BlueskyComments } from "@/components/bluesky-comments"
import { mdxComponents } from "@/components/mdx/mdx-components"
import { PostList } from "@/components/post-list"
import { ShareMenu } from "@/components/share-menu"
import {
  PageContentsBar,
  PageContentsBody,
  usePageContents,
} from "@/components/page-contents"
import { TerminalSection } from "@/components/terminal"
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { BadgeOverflow } from "@/components/ui/badge-overflow"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { site } from "@/content/site"
import { formatDate, londonToday } from "@/lib/dates"
import {
  getAdjacentPosts,
  getLoadedPostContent,
  getPost,
  getRelatedPosts,
  getSeries,
  getPostDescription,
  loadPostContent,
  postUpdatedAt,
} from "@/lib/posts"
import type { PostMeta } from "@/lib/posts"
import { ogImageMeta } from "@/lib/og"
import { postBreadcrumbJsonLd, postJsonLd } from "@/lib/structured-data"

// Posts at least this many years old get a note that they may be out of date
const OLD_AFTER_YEARS = 5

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
    // Counted here, so the prerendered page and the browser agree on it
    const age =
      Number(londonToday().slice(0, 4)) - Number(post.publishedAt.slice(0, 4))
    const { newer, older } = getAdjacentPosts(post.slug)
    // Older and newer are linked below already, so they're not repeated
    const related = getRelatedPosts(
      post.slug,
      [newer, older].flatMap((adjacent) => (adjacent ? [adjacent.slug] : []))
    )
    const description =
      (await getPostDescription(post)) ??
      `${post.title}, a post by ${site.name}.`
    return {
      post,
      description,
      age,
      newer,
      older,
      related,
      series: getSeries(post),
    }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}
    const { post, description, series } = loaderData
    const updatedAt = postUpdatedAt(post)
    const url = `${site.url}/blog/${post.slug}`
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
        ...(updatedAt
          ? [{ property: "article:modified_time", content: updatedAt }]
          : []),
        ...post.categories.map((category) => ({
          property: "article:tag",
          content: category,
        })),
        postJsonLd({ ...post, summary: description }, share[0].content, series),
        postBreadcrumbJsonLd(post),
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
  const { post, age, newer, older, related, series } = Route.useLoaderData()
  const updatedAt = postUpdatedAt(post)
  const navigate = useNavigate()
  const hotkeys = useAppHotkeys()

  // J and K step through the blog like the links at the bottom; R then P picks one
  const goTo = (slug: string) =>
    navigate({ to: "/blog/$slug", params: { slug } })
  useHotkey(hotkeys["post.older"], () => older && goTo(older.slug), {
    enabled: Boolean(older),
  })
  useHotkey(hotkeys["post.newer"], () => newer && goTo(newer.slug), {
    enabled: Boolean(newer),
  })
  useHotkey(hotkeys["post.random"], () =>
    navigate({ to: "/blog/random", search: { from: post.slug } })
  )
  const [category] = post.categories
  const contents = usePageContents(post.headings)

  return (
    <>
      <div aria-hidden="true" className="reading-progress" />
      <main className="mx-auto flex max-w-page flex-col px-6 pb-24">
        <article lang={post.lang}>
          <header className="flex flex-col gap-4 pt-14 pb-8">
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
              {/* Its own line on phones; tags and the share menu share the next */}
              <span className="basis-full font-mono text-xs sm:basis-auto">
                <time dateTime={post.publishedAt}>
                  {formatDate(post.publishedAt, "full")}
                </time>{" "}
                · {post.readingTime} min read
                {updatedAt && (
                  <>
                    {" "}
                    · Updated{" "}
                    <time dateTime={updatedAt}>
                      {formatDate(updatedAt, "full")}
                    </time>
                  </>
                )}
              </span>
              <PostTags key={post.slug} post={post} />
              {/* Stays level with the first line when the tags wrap */}
              <span className="ms-auto shrink-0 self-start">
                <ShareMenu
                  title={post.title}
                  url={`${site.url}/blog/${post.slug}`}
                />
              </span>
            </div>
          </header>
          {/* The contents bar, where it shows, is the divider instead */}
          <Separator
            className={cn(contents.toc.length > 0 && "max-2xl:hidden")}
          />

          <PageContentsBar {...contents} />

          {age >= OLD_AFTER_YEARS && (
            // A note, not an alert: nothing to announce the moment it loads
            <Alert role="note" lang="en" className="mt-8 mb-4">
              <HistoryIcon aria-hidden="true" />
              <AlertTitle>Written in {post.publishedAt.slice(0, 4)}</AlertTitle>
              <AlertDescription>
                Links, prices and advice in it may be out of date.
              </AlertDescription>
              <AlertAction>
                <Badge>{age} years ago</Badge>
              </AlertAction>
            </Alert>
          )}

          {series && <PostSeries {...series} />}

          <PageContentsBody {...contents} className="typeset typeset-post pt-2">
            <Suspense>
              <PostContent slug={post.slug} />
            </Suspense>
          </PageContentsBody>

          {series?.parts[series.index + 1] && (
            // Easy to forget the box at the top by the time you get here
            <nav aria-label="Next in the series" lang="en" className="mt-10">
              <AdjacentPost
                post={series.parts[series.index + 1]}
                label={`Next in ${series.name}, part ${series.index + 2} of ${series.parts.length} →`}
              />
            </nav>
          )}
        </article>

        {post.bluesky && <BlueskyComments key={post.slug} url={post.bluesky} />}

        {related.length > 0 && (
          <TerminalSection
            label="Related posts"
            command={`grep -l '${[...post.tags, ...post.categories].slice(0, 3).join("|").toLowerCase()}' ~/writing`}
            className="pt-14"
          >
            <PostList posts={related} />
          </TerminalSection>
        )}

        <Separator className="mt-14" />
        <nav
          aria-label="More posts"
          className="grid gap-3 pt-6 sm:grid-cols-[1fr_auto_1fr]"
        >
          {/* Empty cells keep "Random" in the middle; phones stack without them */}
          {older ? (
            <AdjacentPost post={older} label="← Older" />
          ) : (
            <span className="max-sm:hidden" />
          )}
          <Link
            to="/blog/random"
            search={{ from: post.slug }}
            // A new pick on every click, never one kept from hovering
            preload={false}
            className="group/nav"
          >
            <Card className="h-full justify-center transition-colors group-hover/nav:bg-muted">
              {/* Content, not a header: headers are size containers, which
                  would give the middle column no width to fit */}
              <CardContent>
                <CardTitle className="flex items-center justify-center gap-2 whitespace-nowrap">
                  <ShuffleIcon aria-hidden="true" className="size-4" />
                  Random post
                </CardTitle>
              </CardContent>
            </Card>
          </Link>
          {newer ? (
            <AdjacentPost post={newer} label="Newer →" alignEnd />
          ) : (
            <span className="max-sm:hidden" />
          )}
        </nav>
      </main>
    </>
  )
}

/** The series the post is part of: its name, and every part, this one marked. */
function PostSeries({
  name,
  parts,
  index,
}: {
  name: string
  parts: Array<PostMeta>
  index: number
}) {
  const position = `Part ${index + 1} of ${parts.length} in a series`
  return (
    <nav aria-label="Series" lang="en" className="mt-8 mb-4">
      <Card size="sm">
        <CardHeader>
          <CardTitle>{name}</CardTitle>
          <CardAction>
            <Tooltip>
              {/* Focusable, so the tooltip shows from the keyboard too */}
              <TooltipTrigger
                render={<Badge tabIndex={0} className="font-mono" />}
              >
                <span aria-hidden="true">
                  {index + 1}/{parts.length}
                </span>
                <span className="sr-only">{position}</span>
              </TooltipTrigger>
              <TooltipContent>{position}</TooltipContent>
            </Tooltip>
          </CardAction>
        </CardHeader>
        <CardContent>
          <ol className="flex list-decimal flex-col gap-1 ps-5 text-sm marker:font-mono marker:text-muted-foreground">
            {parts.map((part, partIndex) => (
              <li key={part.slug} lang={part.lang}>
                {/* Inside the item, so the list keeps its numbers */}
                <div className="flex items-baseline justify-between gap-3">
                  {partIndex === index ? (
                    <span aria-current="page" className="font-medium">
                      {part.title}
                    </span>
                  ) : (
                    <Link
                      to="/blog/$slug"
                      params={{ slug: part.slug }}
                      // As links in the post read (see .typeset-post in styles.css)
                      className="font-medium text-primary underline decoration-primary/40 hover:decoration-primary"
                    >
                      {part.title}
                    </Link>
                  )}
                  {/* As on the blog index, as wide as the longest date */}
                  <time
                    dateTime={part.publishedAt}
                    lang="en"
                    className="min-w-[12ch] shrink-0 text-end font-mono text-xs whitespace-nowrap text-muted-foreground"
                  >
                    {formatDate(part.publishedAt, "full")}
                  </time>
                </div>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </nav>
  )
}

type PostTag = { kind: "category" | "tag"; name: string }

/**
 * The post's categories, then its tags, on one line; a "+3" badge stands in
 * for the ones that don't fit and shows them all when pressed.
 */
function PostTags({ post }: { post: PostMeta }) {
  const [expanded, setExpanded] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const firstHidden = useRef(0)
  const items: Array<PostTag> = [
    ...post.categories.map((name) => ({ kind: "category" as const, name })),
    ...post.tags.map((name) => ({ kind: "tag" as const, name })),
  ]

  // The "+3" badge goes away when pressed, so focus moves to the first badge
  // it was standing in for rather than dropping to the page
  useEffect(() => {
    if (!expanded) return
    const badges = root.current?.lastElementChild?.children
    const badge = badges?.[firstHidden.current]
    if (badge instanceof HTMLElement) badge.focus()
  }, [expanded])

  return (
    // Positioned, so the hidden copy it measures badges with stays inside
    <div ref={root} className="relative min-w-0 flex-1">
      <BadgeOverflow
        items={items}
        // Each badge's width is looked up by its label, so they must differ
        getBadgeLabel={({ kind, name }) => `${kind}:${name}`}
        lineCount={expanded ? items.length : 1}
        className="gap-1.5"
        renderBadge={({ kind, name }) =>
          kind === "category" ? (
            <Badge
              variant="secondary"
              render={<Link to="/blog" search={{ category: name }} />}
            >
              {name}
            </Badge>
          ) : (
            <Badge
              variant="outline"
              lang={post.lang}
              render={<Link to="/blog" search={{ q: name }} />}
            >
              #{name}
            </Badge>
          )
        }
        renderOverflow={(count) => (
          <Badge
            variant="outline"
            aria-label={`Show ${count} more tags`}
            render={
              <button
                type="button"
                onClick={() => {
                  firstHidden.current = items.length - count
                  setExpanded(true)
                }}
              />
            }
          >
            +{count}
          </Badge>
        )}
      />
    </div>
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
    <Link to="/blog/$slug" params={{ slug: post.slug }} className="group/nav">
      <Card className="h-full transition-colors group-hover/nav:bg-muted">
        <CardHeader className={cn(alignEnd && "text-end")}>
          <CardDescription>{label}</CardDescription>
          <CardTitle lang={post.lang}>{post.title}</CardTitle>
        </CardHeader>
      </Card>
    </Link>
  )
}
