import { Link } from "@tanstack/react-router"
import { Flag } from "@/components/flags/flag"
import { revealStyle } from "@/components/terminal"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item"
import { Badge } from "@/components/ui/badge"
import { formatDate } from "@/lib/dates"
import { getSeriesPlace } from "@/lib/posts"
import type { PostMeta } from "@/lib/posts"

/** Post titles with dates, one per row; rows fade in inside a TerminalSection. */
export function PostList({ posts }: { posts: Array<PostMeta> }) {
  return (
    <ItemGroup className="gap-0">
      {posts.map((post, index) => {
        const place = getSeriesPlace(post.slug)
        return (
          <li key={post.slug} data-reveal style={revealStyle(index)}>
            {index > 0 && <ItemSeparator className="my-0" />}
            <Item
              className="relative px-0 py-3.5 [a]:hover:bg-transparent"
              render={<Link to="/blog/$slug" params={{ slug: post.slug }} />}
            >
              {/* An accent bar that slides in from the left, in the gutter */}
              <span
                aria-hidden="true"
                className="absolute inset-y-3 -inset-s-3 w-[3px] -translate-x-2 rounded-full bg-primary opacity-0 group-hover/item:translate-x-0 group-hover/item:opacity-100 group-focus-visible/item:translate-x-0 group-focus-visible/item:opacity-100 motion-safe:transition-[translate,opacity] motion-safe:duration-200"
              />
              <ItemContent className="min-w-0">
                <ItemTitle
                  lang={post.lang}
                  className="line-clamp-none text-sm font-normal motion-safe:transition-transform motion-safe:group-hover/item:translate-x-1"
                >
                  {post.title}
                  {post.lang === "es" && (
                    <>
                      <Flag
                        code="es"
                        width={16}
                        decorative
                        // Inline, so it follows the title's last word
                        style={{ display: "inline-block" }}
                        className="ms-1.5 rounded-xs align-[-0.1em]"
                      />
                      <span lang="en" className="sr-only">
                        (in Spanish)
                      </span>
                    </>
                  )}
                </ItemTitle>
              </ItemContent>
              <ItemActions>
                {place && (
                  <Badge variant="outline" className="font-mono">
                    <span aria-hidden="true">
                      {place.part}/{place.parts}
                    </span>
                    <span lang="en" className="sr-only">
                      Part {place.part} of {place.parts} in {place.name}
                    </span>
                  </Badge>
                )}
                {/* As wide as the longest date, "28 Sept 2026", so the
                    series badges beside it line up */}
                <time
                  dateTime={post.publishedAt}
                  className="min-w-[12ch] text-end font-mono text-xs whitespace-nowrap text-muted-foreground"
                >
                  {formatDate(post.publishedAt, "full")}
                </time>
              </ItemActions>
            </Item>
          </li>
        )
      })}
    </ItemGroup>
  )
}
