import { Link, useLocation } from "@tanstack/react-router"
import { HouseIcon } from "lucide-react"
import { Glitch } from "@/components/canvasui/Glitch"
import { PostList } from "@/components/post-list"
import { TerminalSection } from "@/components/terminal"
import { Button } from "@/components/ui/button"
import { suggestPosts } from "@/lib/posts"

/**
 * The 404 page. The heading glitches every few seconds (in browsers that can
 * draw HTML into a canvas), and posts matching the missing URL are suggested.
 */
export function NotFound() {
  const { pathname } = useLocation()
  const suggestions = suggestPosts(pathname)

  return (
    <main className="mx-auto flex max-w-page flex-col px-6 pb-24">
      {/* The glitch draws inside a fixed-size canvas, so this needs a height */}
      <Glitch interval={2.5} className="mt-10 h-72 sm:h-80">
        <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
          <p
            aria-hidden="true"
            className="font-mono text-9xl leading-none font-semibold tracking-tighter text-primary sm:text-[10rem]"
          >
            404
          </p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Page not found
          </h1>
        </div>
      </Glitch>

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
