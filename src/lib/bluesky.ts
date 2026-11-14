// Replies to a Bluesky post, read from Bluesky's public API. It allows browser
// requests, so they load straight from the visitor's browser.
const API = "https://public.api.bsky.app/xrpc"

/** Replies nest this deep; deeper ones link to the thread on Bluesky. */
export const MAX_REPLY_DEPTH = 4

export type RichTextSegment = { text: string; href?: string }

export type BlueskyReply = {
  url: string
  author: {
    handle: string
    displayName?: string
    avatar?: string
    url: string
  }
  /** Whether the reply is by the post's author. */
  isOriginalPoster: boolean
  segments: Array<RichTextSegment>
  createdAt: string
  likeCount: number
  replyCount: number
  replies: Array<BlueskyReply>
}

export type BlueskyThread = {
  url: string
  likeCount: number
  repostCount: number
  replyCount: number
  replies: Array<BlueskyReply>
}

type Facet = {
  index: { byteStart: number; byteEnd: number }
  features: Array<{ $type: string; uri?: string; did?: string; tag?: string }>
}

type PostView = {
  uri: string
  author: { did: string; handle: string; displayName?: string; avatar?: string }
  record: { text: string; createdAt: string; facets?: Array<Facet> }
  likeCount?: number
  repostCount?: number
  replyCount?: number
}

// Blocked and deleted replies come back without a post
type ThreadNode = { post?: PostView; replies?: Array<ThreadNode> }

const profileUrl = (actor: string) => `https://bsky.app/profile/${actor}`

const postUrl = (post: PostView) =>
  `${profileUrl(post.author.handle)}/post/${post.uri.split("/").at(-1)}`

/** at:// address of a bsky.app post link, or undefined if it isn't one. */
function toAtUri(url: string) {
  const match = /^https:\/\/bsky\.app\/profile\/([^/]+)\/post\/([^/?#]+)/.exec(
    url
  )
  return match && `at://${match[1]}/app.bsky.feed.post/${match[2]}`
}

/**
 * Splits post text into plain runs and links. Facets mark links, mentions and
 * hashtags by UTF-8 byte offsets, so the text is sliced as bytes.
 */
function toSegments(text: string, facets: Array<Facet> = []) {
  const bytes = new TextEncoder().encode(text)
  const decoder = new TextDecoder()
  const slice = (start: number, end?: number) =>
    decoder.decode(bytes.slice(start, end))

  const segments: Array<RichTextSegment> = []
  let cursor = 0
  const sorted = facets.toSorted(
    (a, b) => a.index.byteStart - b.index.byteStart
  )
  for (const { index, features } of sorted) {
    // Skips overlapping or out-of-range facets rather than garbling the text
    if (index.byteStart < cursor || index.byteEnd > bytes.length) continue
    const [feature] = features
    const href =
      feature?.uri ??
      (feature?.did && profileUrl(feature.did)) ??
      (feature?.tag && `https://bsky.app/hashtag/${feature.tag}`)
    if (index.byteStart > cursor) {
      segments.push({ text: slice(cursor, index.byteStart) })
    }
    segments.push({
      text: slice(index.byteStart, index.byteEnd),
      href: href || undefined,
    })
    cursor = index.byteEnd
  }
  if (cursor < bytes.length) segments.push({ text: slice(cursor) })
  return segments
}

function toReplies(
  nodes: Array<ThreadNode> = [],
  rootAuthor: string
): Array<BlueskyReply> {
  return nodes
    .flatMap(({ post, replies }) =>
      post
        ? [
            {
              url: postUrl(post),
              author: {
                handle: post.author.handle,
                displayName: post.author.displayName || undefined,
                avatar: post.author.avatar,
                url: profileUrl(post.author.handle),
              },
              isOriginalPoster: post.author.did === rootAuthor,
              segments: toSegments(post.record.text, post.record.facets),
              createdAt: post.record.createdAt,
              likeCount: post.likeCount ?? 0,
              replyCount: post.replyCount ?? 0,
              replies: toReplies(replies, rootAuthor),
            },
          ]
        : []
    )
    .toSorted((a, b) => a.createdAt.localeCompare(b.createdAt))
}

/** The post at a bsky.app link with its replies, oldest first. */
export async function getBlueskyThread(url: string): Promise<BlueskyThread> {
  const uri = toAtUri(url)
  if (!uri) throw new Error(`Not a Bluesky post link: ${url}`)

  const params = new URLSearchParams({
    uri,
    depth: String(MAX_REPLY_DEPTH),
    parentHeight: "0",
  })
  const response = await fetch(`${API}/app.bsky.feed.getPostThread?${params}`)
  if (!response.ok) throw new Error(`Bluesky thread: ${response.status}`)

  const { thread } = (await response.json()) as {
    thread: ThreadNode & { post: PostView }
  }
  return {
    url: postUrl(thread.post),
    likeCount: thread.post.likeCount ?? 0,
    repostCount: thread.post.repostCount ?? 0,
    replyCount: thread.post.replyCount ?? 0,
    replies: toReplies(thread.replies, thread.post.author.did),
  }
}
