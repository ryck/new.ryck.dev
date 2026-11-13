import { Link } from "@tanstack/react-router"
import { revealStyle } from "@/components/terminal"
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
export function PostList({ posts }: { posts: Array<PostMeta> }) {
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
                  <>
                    <span aria-hidden="true" className="ms-1">
                      🇪🇸
                    </span>
                    <span lang="en" className="sr-only">
                      (in Spanish)
                    </span>
                  </>
                )}
              </ItemTitle>
            </ItemContent>
            <ItemActions>
              <time
                dateTime={post.publishedAt}
                className="font-mono text-xs whitespace-nowrap text-muted-foreground"
              >
                {formatDate(post.publishedAt, "full")}
              </time>
            </ItemActions>
          </Item>
        </div>
      ))}
    </ItemGroup>
  )
}
