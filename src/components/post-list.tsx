import { Link } from "@tanstack/react-router"
import { revealStyle } from "@/components/terminal"
import { Badge } from "@/components/ui/badge"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item"
import { formatDate } from "@/lib/dates"
import type { PostMeta } from "@/lib/posts"

/** Post titles with dates, one per row; rows fade in inside a TerminalSection. */
export function PostList({
  posts,
  dateFormat,
}: {
  posts: Array<PostMeta>
  /** "day" for lists already grouped by year, "month" otherwise */
  dateFormat: "day" | "month"
}) {
  return (
    <ItemGroup className="gap-0">
      {posts.map((post, index) => (
        <div key={post.slug} data-reveal style={revealStyle(index)}>
          {index > 0 && <ItemSeparator className="my-0" />}
          <Item
            className="px-0 py-3.5 [a]:hover:bg-transparent"
            render={<Link to="/blog/$slug" params={{ slug: post.slug }} />}
          >
            <ItemContent className="min-w-0">
              <ItemTitle
                lang={post.lang}
                className="line-clamp-none text-sm font-normal motion-safe:transition-transform motion-safe:group-hover/item:translate-x-1"
              >
                {post.title}
                {post.lang === "es" && (
                  <Badge
                    variant="outline"
                    className="font-mono"
                    aria-label="In Spanish"
                  >
                    ES
                  </Badge>
                )}
              </ItemTitle>
            </ItemContent>
            <ItemActions>
              <time
                dateTime={post.publishedAt}
                className="font-mono text-xs whitespace-nowrap text-muted-foreground"
              >
                {formatDate(post.publishedAt, dateFormat)}
              </time>
            </ItemActions>
          </Item>
        </div>
      ))}
    </ItemGroup>
  )
}
