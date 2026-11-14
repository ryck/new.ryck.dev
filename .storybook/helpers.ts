// Helpers for stories that touch browser APIs

/**
 * Swaps the clipboard for one that always works, for a story's beforeEach.
 * Browsers only allow copying after a real click, which automated runs
 * don't count. Returns the cleanup that puts the real one back.
 */
export function mockClipboard() {
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText: async () => {} },
  })
  // Removing the stub uncovers the real clipboard on Navigator's prototype
  return () => {
    Reflect.deleteProperty(navigator, "clipboard")
  }
}

/**
 * Answers fetch requests whose URL contains `match` with `body` (or fails
 * them with `status`), for a story's beforeEach. Other requests go through.
 * Returns the cleanup that restores fetch.
 */
export function mockFetch(
  match: string,
  response: { body?: unknown; status?: number; delay?: number }
) {
  const realFetch = window.fetch
  window.fetch = async (input, init) => {
    const url = input instanceof Request ? input.url : String(input)
    if (!url.includes(match)) return realFetch(input, init)
    if (response.delay) {
      await new Promise((resolve) => setTimeout(resolve, response.delay))
    }
    return Response.json(response.body ?? {}, {
      status: response.status ?? 200,
    })
  }
  return () => {
    window.fetch = realFetch
  }
}
