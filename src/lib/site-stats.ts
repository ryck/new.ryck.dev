import { globSync, readFileSync } from "node:fs"

// Numbers about the site's own code, counted from its files when it's built
// and served as `virtual:site-stats` (see vite.config.ts). The deployed server
// has no source files to count

export type SiteStats = {
  /** Unit tests, counting each row of an `it.each` table, plus stories */
  tests: number
  /** Stories, each of which also runs as a browser test */
  stories: number
  /** React components, not counting their stories */
  components: number
  /** Non-blank lines of TypeScript and CSS, generated files aside */
  lines: number
}

/**
 * Tests in a test file as Vitest runs them: one per `it`/`test` call, and one
 * per row of the table an `it.each([...])` runs over.
 */
export function countTests(source: string) {
  let count = 0
  for (const match of source.matchAll(/\b(?:it|test)(\.each\(\s*\[)?/g)) {
    // Bare words like "it" in comments or strings don't count, only calls
    const rest = source.slice(match.index + match[0].length)
    if (match[1]) count += countRows(rest)
    else if (/^\s*\(/.test(rest)) count += 1
  }
  return count
}

/** Items in an array literal, from just after its `[` to the matching `]`. */
function countRows(source: string) {
  let depth = 0
  let rows = 0
  let quote: string | null = null
  for (const [index, char] of [...source].entries()) {
    if (quote) {
      if (char === quote && source[index - 1] !== "\\") quote = null
    } else if (char === '"' || char === "'" || char === "`") quote = char
    else if ("[{(".includes(char)) {
      // A row starts with the first bracket at the table's own level
      if (depth === 0) rows += 1
      depth += 1
    } else if ("]})".includes(char)) {
      if (depth === 0) return rows
      depth -= 1
    }
  }
  return rows
}

/** Stories in a stories file: its named exports. */
export function countStories(source: string) {
  return source.match(/^export const \w+/gm)?.length ?? 0
}

const read = (pattern: string | Array<string>, exclude: Array<string> = []) =>
  globSync(pattern, { exclude }).map((file) => readFileSync(file, "utf8"))

export function readSiteStats(): SiteStats {
  const stories = read("src/**/*.stories.tsx").reduce(
    (sum, source) => sum + countStories(source),
    0
  )
  const unitTests = read("src/**/*.test.ts").reduce(
    (sum, source) => sum + countTests(source),
    0
  )
  const lines = read(
    ["src/**/*.{ts,tsx,css}", ".storybook/**/*.{ts,tsx}", "*.ts"],
    ["src/routeTree.gen.ts"]
  ).reduce(
    (sum, source) =>
      sum + source.split("\n").filter((line) => line.trim()).length,
    0
  )
  return {
    tests: unitTests + stories,
    stories,
    components: globSync("src/components/**/*.tsx", {
      exclude: ["src/components/**/*.stories.tsx"],
    }).length,
    lines,
  }
}

const MODULE_ID = "virtual:site-stats"

/** Serves `virtual:site-stats`, counted once per build or dev server start. */
export function siteStatsPlugin() {
  return {
    name: "site-stats",
    resolveId: (id: string) =>
      id === MODULE_ID ? `\0${MODULE_ID}` : undefined,
    load: (id: string) =>
      id === `\0${MODULE_ID}`
        ? `export default ${JSON.stringify(readSiteStats())}`
        : undefined,
  }
}
