import { Link, useLocation } from "@tanstack/react-router"
import { HouseIcon } from "lucide-react"
import { ErrorHeading } from "@/components/error-heading"
import { PostList } from "@/components/post-list"
import { TerminalSection } from "@/components/terminal"
import { Button } from "@/components/ui/button"
import { suggestPosts } from "@/lib/posts"

// The heading's command can't wrap, so on a phone it fits about this many
// characters; further words are left out of it, though still searched for
const MAX_COMMAND = 44

const grep = (words: Array<string>) =>
  `grep -ilE '${words.join("|")}' ~/writing`

/**
 * The search the suggestions came from, as a grep for the URL's words that
 * matched: "grep -ilE 'unifi|sky' ~/writing".
 */
function grepCommand(words: Array<string>) {
  let shown = words.slice(0, 1)
  for (const word of words.slice(1)) {
    if (grep([...shown, word]).length > MAX_COMMAND) break
    shown = [...shown, word]
  }
  return grep(shown)
}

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

      {suggestions.posts.length > 0 && (
        <TerminalSection
          label="Were you looking for"
          command={grepCommand(suggestions.words)}
          className="pt-14"
        >
          <PostList posts={suggestions.posts} />
        </TerminalSection>
      )}
    </main>
  )
}
