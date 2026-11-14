import { HttpResponse, delay, http } from "msw"

// Bluesky threads for stories, shaped like the getPostThread response, and
// MSW handlers that serve them (see src/lib/bluesky.ts for the real request)

const getPostThread =
  "https://public.api.bsky.app/xrpc/app.bsky.feed.getPostThread"

/** The post link that comment stories pass in. */
export const blueskyPostUrl = "https://bsky.app/profile/ryck.dev/post/root"

type Author = { did: string; handle: string; name: string }

const rick: Author = {
  did: "did:plc:rick",
  handle: "ryck.dev",
  name: "Ricardo Gonzalez",
}

const readers: Array<Author> = [
  ["ana", "Ana López"],
  ["tom", "Tom Baker"],
  ["mei", "Mei Chen"],
  ["sam", "Sam O'Neill"],
  ["joe", "Joe Bloggs"],
].map(([id, name]) => ({
  did: `did:plc:${id}`,
  handle: `${id}.bsky.social`,
  name: name ?? "",
}))

let nextId = 0

function post(text: string, author: Author, hoursAgo: number, likes = 0) {
  nextId += 1
  return {
    uri: `at://${author.did}/app.bsky.feed.post/${nextId}`,
    author: {
      did: author.did,
      handle: author.handle,
      displayName: author.name,
      avatar: "/avatar.jpg",
    },
    record: {
      text,
      createdAt: new Date(Date.now() - hoursAgo * 3_600_000).toISOString(),
    },
    likeCount: likes,
    replyCount: 0,
    repostCount: 0,
  }
}

type Node = { post: ReturnType<typeof post>; replies?: Array<Node> }

/** Every reply in a thread, however deep. */
const countReplies = (nodes: Array<Node> = []): number =>
  nodes.reduce((sum, node) => sum + 1 + countReplies(node.replies), 0)

const root = (replies: Array<Node>) => ({
  post: {
    ...post("New post!", rick, 48, 24),
    repostCount: 3,
    replyCount: countReplies(replies),
  },
  replies,
})

/** Two replies, one with an answer from Rick. */
export const sampleThread = root([
  {
    post: post(
      "Great write-up, the Sky part saved me an afternoon.",
      readers[0]!,
      5,
      4
    ),
    replies: [{ post: post("Thanks! Glad it helped 🙌", rick, 4, 2) }],
  },
  { post: post("Does this still work with the new router?", readers[1]!, 1) },
])

/**
 * A busy thread: a dozen replies, some answered several levels deep, as far
 * as the site nests them before linking to Bluesky.
 */
export const busyThread = root(
  Array.from({ length: 12 }, (_, index) => {
    const reader = readers[index % readers.length]!
    const hours = 40 - index * 3
    const conversation: Node = {
      post: post(
        `Reply ${index + 1}: ${index % 3 === 0 ? "This is exactly what I needed. I'd been fighting with the setup for days and the second step was the missing piece." : "Nice one!"}`,
        reader,
        hours,
        index % 4
      ),
    }
    // Every third reply turns into a back-and-forth four levels deep
    if (index % 3 === 0) {
      conversation.replies = [
        {
          post: post("Which firmware are you on?", rick, hours - 1, 1),
          replies: [
            {
              post: post("The latest one, 4.x", reader, hours - 1.5),
              replies: [
                {
                  post: post(
                    "Then it should work, try a reboot",
                    rick,
                    hours - 2
                  ),
                  replies: [
                    {
                      post: post(
                        "That did it, thanks!",
                        reader,
                        hours - 2.5,
                        3
                      ),
                    },
                  ],
                },
              ],
            },
          ],
        },
      ]
    }
    return conversation
  })
)

export const emptyThread = root([])

/** MSW handlers for the thread request, for a story's `beforeEach`. */
export const blueskyHandlers = {
  thread: (thread: unknown) =>
    http.get(getPostThread, () => HttpResponse.json({ thread })),
  loading: () => http.get(getPostThread, () => delay("infinite")),
  error: () =>
    http.get(getPostThread, () => new HttpResponse(null, { status: 500 })),
}
