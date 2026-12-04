import { describe, expect, it } from "vitest"
import { countStories, countTests } from "@/lib/site-stats"

// Sources are put together from pieces, so the site's own count of tests
// doesn't take these examples for real ones
const call = (name: string, rest: string) => `${name}${rest}`

describe("countTests", () => {
  it("counts each it and test call", () => {
    const source = [
      call("it", '("adds", () => {})'),
      call("test", '("subtracts", () => {})'),
      call("  it", '("indented", () => {})'),
    ].join("\n")
    expect(countTests(source)).toBe(3)
  })

  it("counts every row an it.each runs over", () => {
    const source = call(
      "it.each",
      `([
        ["a string, with a comma", { nested: [1, 2] }],
        ["a ] in a string", "it's fine"],
        [3, 4],
      ])("rejects %s", () => {})`
    )
    expect(countTests(source)).toBe(3)
  })

  it("ignores the word on its own", () => {
    expect(countTests("// it works, test passed")).toBe(0)
  })
})

describe("countStories", () => {
  it("counts named exports, not the default", () => {
    const source = [
      "export default meta",
      "export const Default = {}",
      "export const Empty: Story = {}",
    ].join("\n")
    expect(countStories(source)).toBe(2)
  })
})
