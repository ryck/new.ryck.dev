// Helpers for stories that touch browser APIs. Network requests are mocked
// with MSW in each story (see bluesky-comments.stories.tsx)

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
