import { afterEach, describe, expect, it, vi } from "vitest"
import { getBlueskyThread } from "@/lib/bluesky"

const AUTHOR = "did:plc:rick"

const post = (
  id: string,
  text: string,
  options: { did?: string; createdAt?: string; facets?: Array<unknown> } = {}
) => ({
  uri: `at://${options.did ?? "did:plc:someone"}/app.bsky.feed.post/${id}`,
  author: {
    did: options.did ?? "did:plc:someone",
    handle: options.did === AUTHOR ? "ryck.dev" : "someone.bsky.social",
  },
  record: {
    text,
    createdAt: options.createdAt ?? "2026-01-01T00:00:00Z",
    facets: options.facets,
  },
  likeCount: 1,
})

/** Answers the next getPostThread request with this thread. */
function mockThread(thread: unknown) {
  const fetch = vi.fn(async (_url: string) => Response.json({ thread }))
  vi.stubGlobal("fetch", fetch)
  return fetch
}

/** Length of text in UTF-8 bytes, as Bluesky counts it. */
const bytes = (text: string) => new TextEncoder().encode(text).length

afterEach(() => {
  vi.unstubAllGlobals()
})

describe("getBlueskyThread", () => {
  it("asks for the post at a bsky.app link", async () => {
    const fetch = mockThread({ post: post("abc", "Hi", { did: AUTHOR }) })
    await getBlueskyThread("https://bsky.app/profile/ryck.dev/post/abc")
    const url = new URL(fetch.mock.calls[0]?.[0] ?? "")
    expect(url.searchParams.get("uri")).toBe(
      "at://ryck.dev/app.bsky.feed.post/abc"
    )
  })

  it("rejects links that aren't Bluesky posts", async () => {
    await expect(getBlueskyThread("https://example.com")).rejects.toThrow(
      "Not a Bluesky post link"
    )
  })

  it("sorts replies oldest first, drops deleted ones and flags the author", async () => {
    mockThread({
      post: post("root", "Post", { did: AUTHOR }),
      replies: [
        { post: post("b", "Later", { createdAt: "2026-01-02T00:00:00Z" }) },
        {},
        {
          post: post("a", "Earlier", {
            did: AUTHOR,
            createdAt: "2026-01-01T00:00:00Z",
          }),
        },
      ],
    })
    const thread = await getBlueskyThread(
      "https://bsky.app/profile/ryck.dev/post/root"
    )
    expect(
      thread.replies.map(({ segments, isOriginalPoster }) => [
        segments[0]?.text,
        isOriginalPoster,
      ])
    ).toEqual([
      ["Earlier", true],
      ["Later", false],
    ])
  })

  // Facet offsets count UTF-8 bytes, so text with emoji before a link must
  // still split in the right place
  it("turns facets into links by byte offset", async () => {
    const text = "🎉 see ryck.dev #web"
    const linkStart = bytes("🎉 see ")
    const tagStart = bytes("🎉 see ryck.dev ")
    mockThread({
      post: post("root", "Post", { did: AUTHOR }),
      replies: [
        {
          post: post("a", text, {
            facets: [
              {
                index: { byteStart: tagStart, byteEnd: bytes(text) },
                features: [{ $type: "tag", tag: "web" }],
              },
              {
                index: { byteStart: linkStart, byteEnd: tagStart - 1 },
                features: [{ $type: "link", uri: "https://ryck.dev" }],
              },
            ],
          }),
        },
      ],
    })
    const thread = await getBlueskyThread(
      "https://bsky.app/profile/ryck.dev/post/root"
    )
    expect(thread.replies[0]?.segments).toEqual([
      { text: "🎉 see " },
      { text: "ryck.dev", href: "https://ryck.dev" },
      { text: " " },
      { text: "#web", href: "https://bsky.app/hashtag/web" },
    ])
  })
})
