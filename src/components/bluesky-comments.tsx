import { useEffect, useState } from "react"
import { IconBrandBluesky } from "@tabler/icons-react"
import { HeartIcon, MessageCircleIcon, Repeat2Icon } from "lucide-react"
import { TerminalSection, revealStyle } from "@/components/terminal"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { formatDate } from "@/lib/dates"
import { getBlueskyThread } from "@/lib/bluesky"
import type { BlueskyReply, BlueskyThread } from "@/lib/bluesky"

type State =
  | { status: "loading" }
  | { status: "ready"; thread: BlueskyThread }
  | { status: "error" }

/**
 * Replies to the post's Bluesky thread, shown as comments. Loaded after the
 * page, so Bluesky never slows it down; placeholders hold their space meanwhile.
 */
export function BlueskyComments({ url }: { url: string }) {
  const [state, setState] = useState<State>({ status: "loading" })

  useEffect(() => {
    let cancelled = false
    getBlueskyThread(url)
      .then((thread) => !cancelled && setState({ status: "ready", thread }))
      .catch(() => !cancelled && setState({ status: "error" }))
    return () => {
      cancelled = true
    }
  }, [url])

  const thread = state.status === "ready" ? state.thread : undefined

  return (
    <>
      <Separator className="mt-14" />
      <TerminalSection
        label="Comments"
        command="bsky replies"
        className="pt-8"
        action={
          // The thread's numbers sit beside the button, in the prompt's row
          <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
            {thread && (
              <p className="flex gap-3 font-mono text-xs text-muted-foreground">
                <Count
                  icon={HeartIcon}
                  value={thread.likeCount}
                  label="likes"
                />
                <Count
                  icon={Repeat2Icon}
                  value={thread.repostCount}
                  label="reposts"
                />
                <Count
                  icon={MessageCircleIcon}
                  value={thread.replyCount}
                  label="replies"
                />
              </p>
            )}
            <Button
              size="sm"
              nativeButton={false}
              className="bg-(--bluesky) text-white hover:bg-(--bluesky-hover)"
              render={
                <a
                  href={thread?.url ?? url}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
            >
              <IconBrandBluesky
                data-icon="inline-start"
                className="bluesky-butterfly"
              />
              Reply on Bluesky
            </Button>
          </div>
        }
      >
        {state.status === "loading" ? (
          <RepliesSkeleton />
        ) : thread ? (
          <>
            {thread.replies.length > 0 ? (
              <ReplyList replies={thread.replies} />
            ) : (
              <p data-reveal className="text-muted-foreground">
                No replies yet. Start the conversation on Bluesky.
              </p>
            )}
          </>
        ) : (
          <p data-reveal className="text-muted-foreground">
            Couldn&apos;t load the replies. They&apos;re still on Bluesky.
          </p>
        )}
      </TerminalSection>
    </>
  )
}

/** Stand-ins shaped like replies, while the thread loads. */
function RepliesSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-6">
      <span className="sr-only">Loading replies…</span>
      {[0.8, 0.55].map((width) => (
        <div key={width} aria-hidden="true" className="flex gap-3">
          <Skeleton className="size-8 shrink-0 rounded-full" />
          <div className="flex flex-1 flex-col gap-2 pt-1">
            <Skeleton className="h-3.5 w-40" />
            <Skeleton className="h-3.5" style={{ width: `${width * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  )
}

function Count({
  icon: Icon,
  value,
  label,
}: {
  icon: typeof HeartIcon
  value: number
  label: string
}) {
  return (
    <span className="flex items-center gap-1.5">
      <Icon aria-hidden="true" className="size-3.5" />
      {value}
      <span className="sr-only">{label}</span>
    </span>
  )
}

function ReplyList({
  replies,
  nested = false,
}: {
  replies: Array<BlueskyReply>
  nested?: boolean
}) {
  return (
    <ol
      className={
        nested
          ? "ms-4 mt-4 flex flex-col gap-4 border-s ps-4"
          : "flex flex-col gap-6"
      }
    >
      {replies.map((reply, index) => (
        <li
          key={reply.url}
          data-reveal={nested ? undefined : true}
          style={nested ? undefined : revealStyle(index + 1)}
        >
          <Reply reply={reply} />
        </li>
      ))}
    </ol>
  )
}

function Reply({ reply }: { reply: BlueskyReply }) {
  const { author } = reply
  const name = author.displayName ?? author.handle
  // Replies too deep to load, or hidden by Bluesky, are left on Bluesky
  const unshown = reply.replyCount - reply.replies.length

  return (
    <article className="flex gap-3">
      <a
        href={author.url}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={-1}
        aria-hidden="true"
      >
        <Avatar>
          {author.avatar && <AvatarImage src={author.avatar} alt="" />}
          <AvatarFallback>{name.slice(0, 1).toUpperCase()}</AvatarFallback>
        </Avatar>
      </a>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <header className="flex flex-wrap items-baseline gap-x-2 text-sm">
          <a
            href={author.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium hover:text-primary"
          >
            {name}
          </a>
          <span className="truncate text-muted-foreground">
            @{author.handle}
          </span>
          {reply.isOriginalPoster && <Badge variant="secondary">Author</Badge>}
          <a
            href={reply.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-xs text-muted-foreground hover:text-foreground"
          >
            <time dateTime={reply.createdAt}>
              {formatDate(reply.createdAt, "full")}
            </time>
          </a>
        </header>
        <p className="text-sm break-words whitespace-pre-wrap">
          {reply.segments.map((segment, index) =>
            segment.href ? (
              <a
                key={index}
                href={segment.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline-offset-4 hover:underline"
              >
                {segment.text}
              </a>
            ) : (
              segment.text
            )
          )}
        </p>
        {reply.likeCount > 0 && (
          <span className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
            <HeartIcon aria-hidden="true" className="size-3" />
            {reply.likeCount}
            <span className="sr-only">likes</span>
          </span>
        )}
        {reply.replies.length > 0 && (
          <ReplyList replies={reply.replies} nested />
        )}
        {unshown > 0 && (
          <a
            href={reply.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 text-xs text-muted-foreground hover:text-primary"
          >
            {unshown} more {unshown === 1 ? "reply" : "replies"} on Bluesky →
          </a>
        )}
      </div>
    </article>
  )
}
