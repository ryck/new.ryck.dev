import { Link, useLocation } from "@tanstack/react-router"
import { HouseIcon } from "lucide-react"
import { ErrorHeading } from "@/components/error-heading"
import { PostList } from "@/components/post-list"
import { TerminalSection } from "@/components/terminal"
import { Button } from "@/components/ui/button"
import { suggestPosts } from "@/lib/posts"

/** The 404 page, suggesting posts that match the missing URL. */
export function NotFound() {
  const { pathname } = useLocation()
  const suggestions = suggestPosts(pathname)

  return (
    <main className="mx-auto flex max-w-page flex-col px-6 pb-24">
      <ErrorHeading code={404} title="Page not found" />

      <Button
        variant="outline"
        size="lg"
        nativeButton={false}
        render={<Link to="/" />}
        className="self-center"
      >
        <HouseIcon data-icon="inline-start" />
        Back home
      </Button>

      {suggestions.length > 0 && (
        <TerminalSection
          label="Were you looking for"
          command="grep -il ~/writing"
          className="pt-14"
        >
          <PostList posts={suggestions} />
        </TerminalSection>
      )}
    </main>
  )
}
