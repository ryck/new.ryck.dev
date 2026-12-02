/**
 * Copies today's health numbers from the live site into .health/today.json,
 * where `pnpm dev` reads them, as the phone can't reach the dev server.
 *
 *   pnpm health:pull
 *   pnpm health:pull --local
 *
 * The site only shows numbers dated today, so --local moves the last pulled
 * day to today instead, for working offline.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { site } from "../src/content/site.ts"
import type { HealthToday } from "../src/lib/health.ts"

const FILE = ".health/today.json"
const LOCAL = process.argv.includes("--local")

const previous = await readFile(FILE, "utf8")
  .then((text) => JSON.parse(text) as HealthToday)
  .catch(() => null)

// The site's londonDay, which can't be imported here: en-CA is YYYY-MM-DD
const londonDay = (date: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(date)

/** The same numbers, moved forward whole days so they fall on today. */
function redate(health: HealthToday): HealthToday {
  const days = Math.round(
    (Date.parse(`${londonDay(new Date())}T12:00:00Z`) -
      Date.parse(`${health.date}T12:00:00Z`)) /
      86_400_000
  )
  const shift = (date: string) =>
    new Date(Date.parse(date) + days * 86_400_000).toISOString()
  // Not later than now, or the export would be from the future
  const updatedAt = new Date(
    Math.min(Date.parse(shift(health.updatedAt)), Date.now())
  ).toISOString()
  return {
    ...health,
    date: londonDay(new Date()),
    updatedAt,
    sleep: health.sleep && {
      ...health.sleep,
      start: shift(health.sleep.start),
      end: shift(health.sleep.end),
    },
  }
}

async function pull() {
  // Public, and cached for up to 5 minutes unless a new export cleared it
  const response = await fetch(`${site.url}/api/health`)
  if (!response.ok) {
    console.error(`${site.url}/api/health: ${response.status}`)
    process.exit(1)
  }
  // Empty (204) when the phone hasn't sent anything today
  return response.status === 204
    ? null
    : ((await response.json()) as HealthToday | null)
}

if (LOCAL && !previous) {
  console.error("Nothing to re-date: run pnpm health:pull once while online.")
  process.exit(1)
}
const today = LOCAL && previous ? redate(previous) : await pull()
if (!today?.date) {
  console.log("Nothing to pull: the phone hasn't sent any numbers today.")
  process.exit(0)
}

await mkdir(".health", { recursive: true })
await writeFile(FILE, JSON.stringify(today, null, 2))

// Same zone as the site, which counts days in London
const day = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "Europe/London",
})
const time = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/London",
})
const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" })

/** "42 minutes ago", "3 hours ago" or "2 days ago". */
function ago(date: string) {
  const minutes = Math.round((Date.parse(date) - Date.now()) / 60_000)
  if (Math.abs(minutes) < 60) return relative.format(minutes, "minute")
  const hours = Math.round(minutes / 60)
  if (Math.abs(hours) < 24) return relative.format(hours, "hour")
  return relative.format(Math.round(hours / 24), "day")
}

const metrics = Object.keys(today.metrics)
const { sleep } = today

const rows: Array<[string, string]> = [
  ["Day", day.format(new Date(`${today.date}T12:00:00Z`))],
  [
    "Exported",
    `${time.format(new Date(today.updatedAt))} London, ${ago(today.updatedAt)}`,
  ],
  [
    "Since last pull",
    LOCAL
      ? `re-dated from ${previous?.date}, offline`
      : !previous
        ? "first pull"
        : previous.updatedAt === today.updatedAt
          ? "same export, nothing new"
          : `newer than the ${time.format(new Date(previous.updatedAt))} export`,
  ],
  ["Metrics", `${metrics.length}: ${metrics.join(", ")}`],
  [
    "Sleep",
    sleep
      ? `${(sleep.minutes / 60).toFixed(1)} h, ${time.format(new Date(sleep.start))} → ${time.format(new Date(sleep.end))}, ${Object.keys(sleep.metrics).length} night readings`
      : "none (no sleep session ended today)",
  ],
]

const width = Math.max(...rows.map(([label]) => label.length))
console.log(
  LOCAL
    ? `Re-dated the last pulled numbers to today in ${FILE}\n`
    : `Pulled health numbers from ${site.url} into ${FILE}\n`
)
for (const [label, value] of rows) {
  console.log(`  ${label.padEnd(width)}  ${value}`)
}
