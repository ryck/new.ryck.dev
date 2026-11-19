import { Link, createFileRoute, useNavigate } from "@tanstack/react-router"
import { SearchIcon, SearchXIcon, XIcon } from "lucide-react"
import { useState } from "react"
import { PostList } from "@/components/post-list"
import { TerminalSection, revealStyle } from "@/components/terminal"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  getCategories,
  getPosts,
  getPostsOnThisDay,
  getYearCounts,
  postYear,
} from "@/lib/posts"
import type { PostMeta } from "@/lib/posts"
import { site } from "@/content/site"
import { shareMeta } from "@/lib/og"
import { londonToday } from "@/lib/dates"
import { blogJsonLd } from "@/lib/structured-data"

type BlogSearch = {
  q?: string
  lang?: "en" | "es"
  category?: string
  year?: number
}

// Years before this are only listed under "Archive" until one is picked
const ARCHIVE_BEFORE = "2011"
const TOP_CATEGORIES = 8

export const Route = createFileRoute("/blog/")({
  validateSearch: (search: Record<string, unknown>): BlogSearch => ({
    q: typeof search.q === "string" && search.q ? search.q : undefined,
    lang:
      search.lang === "en" || search.lang === "es" ? search.lang : undefined,
    category:
      typeof search.category === "string" && search.category
        ? search.category
        : undefined,
    // The router parses ?year=2008 as a number; keep it one so the URL stays clean
    year: Number.isInteger(Number(search.year))
      ? Number(search.year)
      : undefined,
  }),
  head: () => ({
    meta: [
      ...shareMeta({
        title: "Blog",
        description: "Writing since 2004, mostly in Spanish.",
        meta: "ryck.dev/blog",
        path: "/blog",
      }),
      { title: `Blog - ${site.brand}` },
      {
        name: "description",
        content:
          "Writing since 2004, mostly in Spanish: the internet, Apple, gadgets and life in London.",
      },
      blogJsonLd(getPosts()),
    ],
  }),
  // Today's date comes from the loader, so the server and the browser agree on it
  loader: () => ({ today: londonToday() }),
  headers: () => ({
    "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
  }),
  component: BlogIndex,
})

function matches(post: PostMeta, search: BlogSearch) {
  if (search.lang && post.lang !== search.lang) return false
  if (search.category && !post.categories.includes(search.category))
    return false
  if (search.year && postYear(post) !== String(search.year)) return false
  if (search.q) {
    const q = search.q.toLowerCase()
    const haystack = [
      post.title,
      post.summary ?? "",
      ...post.categories,
      ...post.tags,
    ]
      .join(" ")
      .toLowerCase()
    if (!haystack.includes(q)) return false
  }
  return true
}

/** Posts from this day, or else this week, in earlier years. */
function OnThisDay({ today }: { today: string }) {
  const { range, posts } = getPostsOnThisDay(today)
  if (posts.length === 0) return null

  return (
    <TerminalSection
      label={range === "day" ? "On this day" : "This week"}
      command={`ls ~/writing/*/${today.slice(5)}${range === "week" ? "±3" : ""}`}
      className="pt-10"
    >
      <PostList posts={posts} />
    </TerminalSection>
  )
}

function groupByYear(posts: Array<PostMeta>) {
  const groups = new Map<string, Array<PostMeta>>()
  for (const post of posts) {
    const year = postYear(post)
    groups.set(year, [...(groups.get(year) ?? []), post])
  }
  return [...groups]
}

function BlogIndex() {
  const search = Route.useSearch()
  const { today } = Route.useLoaderData()
  const navigate = useNavigate({ from: Route.fullPath })
  const [showAllCategories, setShowAllCategories] = useState(false)

  const allPosts = getPosts()
  const categories = getCategories()
  const filtering = Boolean(
    search.q || search.lang || search.category || search.year
  )
  const results = allPosts.filter((post) => matches(post, search))
  // Unfiltered, older years collapse into the archive
  const listed = filtering
    ? results
    : results.filter((post) => postYear(post) >= ARCHIVE_BEFORE)
  const archive = getYearCounts().filter(({ year }) => year < ARCHIVE_BEFORE)
  const shownCategories = showAllCategories
    ? categories
    : categories.slice(0, TOP_CATEGORIES)

  const setSearch = (next: Partial<BlogSearch>) =>
    navigate({
      search: (prev) => ({ ...prev, ...next }),
      replace: true,
      resetScroll: false,
    })

  return (
    <main className="mx-auto flex max-w-page flex-col px-6 pb-24">
      <section className="flex flex-col gap-3 pt-18 pb-8">
        <h1 className="text-4xl font-semibold tracking-tight">Blog</h1>
        <p className="text-base text-muted-foreground">
          Writing since 2004: {allPosts.length} posts, mostly in Spanish, on the
          internet, Apple, gadgets and life in London.
        </p>
      </section>

      <section aria-label="Filters" className="flex flex-col gap-3 pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <InputGroup className="h-9 min-w-60 flex-1">
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              aria-label="Filter posts"
              placeholder="Filter posts…"
              value={search.q ?? ""}
              onChange={(event) =>
                setSearch({ q: event.target.value || undefined })
              }
            />
          </InputGroup>
          <ToggleGroup
            aria-label="Language"
            variant="outline"
            spacing={0}
            value={[search.lang ?? "all"]}
            onValueChange={(value) => {
              const lang = value[0]
              // Ignore deselecting the active item; one language is always picked
              if (!lang) return
              setSearch({
                lang: lang === "all" ? undefined : (lang as "en" | "es"),
              })
            }}
          >
            <ToggleGroupItem value="all">All</ToggleGroupItem>
            <ToggleGroupItem value="en">English</ToggleGroupItem>
            <ToggleGroupItem value="es">Español</ToggleGroupItem>
          </ToggleGroup>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {shownCategories.map(({ name, count }) => {
            const active = search.category === name
            return (
              <Badge
                key={name}
                variant={active ? "default" : "outline"}
                render={
                  <Link
                    to="/blog"
                    search={(prev) => ({
                      ...prev,
                      category: active ? undefined : name,
                    })}
                    replace
                    resetScroll={false}
                    // Links can't be pressed, but the active filter is current
                    aria-current={active ? "true" : undefined}
                  />
                }
              >
                {name}
                <span
                  className={active ? "font-normal" : "text-muted-foreground"}
                >
                  {count}
                </span>
              </Badge>
            )
          })}
          {categories.length > TOP_CATEGORIES && (
            <Button
              variant="link"
              size="xs"
              onClick={() => setShowAllCategories((shown) => !shown)}
            >
              {showAllCategories ? "Fewer categories" : "All categories"}
            </Button>
          )}
        </div>
        {filtering && (
          <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
            <span>
              {results.length} {results.length === 1 ? "post" : "posts"}
            </span>
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<Link to="/blog" />}
            >
              <XIcon data-icon="inline-start" />
              Clear filters
            </Button>
          </div>
        )}
      </section>
      <Separator />

      {listed.length === 0 ? (
        <Empty className="py-16">
          <EmptyHeader>
            <EmptyMedia>
              <SearchXIcon
                aria-hidden="true"
                className="size-12 text-muted-foreground"
              />
            </EmptyMedia>
            {/* A heading, so screen readers can jump to the result */}
            <EmptyTitle className="text-lg">
              <h2>No posts found</h2>
            </EmptyTitle>
            <EmptyDescription>
              Try a different word, language or category.
            </EmptyDescription>
          </EmptyHeader>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link to="/blog" />}
          >
            Clear filters
          </Button>
        </Empty>
      ) : (
        groupByYear(listed).map(([year, posts]) => (
          <TerminalSection
            key={year}
            label={year}
            command={`ls ~/writing/${year}`}
            className="pt-8"
          >
            <PostList posts={posts} />
          </TerminalSection>
        ))
      )}

      {!filtering && <OnThisDay today={today} />}

      {!filtering && archive.length > 0 && (
        <TerminalSection
          label="Archive"
          command="ls ~/writing/archive"
          className="pt-10"
        >
          <div className="flex flex-wrap gap-1.5">
            {archive.map(({ year, count }, index) => (
              <Badge
                key={year}
                data-reveal
                style={revealStyle(index)}
                variant="outline"
                className="font-mono"
                render={<Link to="/blog" search={{ year: Number(year) }} />}
              >
                {year}
                <span className="text-muted-foreground">{count}</span>
              </Badge>
            ))}
          </div>
        </TerminalSection>
      )}
    </main>
  )
}
