/**
 * Copies today's health numbers from the live site into .health/today.json,
 * where `pnpm dev` reads them, as the phone can't reach the dev server.
 *
 *   pnpm health:pull
 *
 * Needs HEALTH_WEBHOOK_TOKEN in .env.local, the same token the phone sends.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { site } from "../src/content/site.ts"
import type { HealthToday } from "../src/lib/health.ts"

const FILE = ".health/today.json"

const token = process.env.HEALTH_WEBHOOK_TOKEN
if (!token) {
  console.error("Set HEALTH_WEBHOOK_TOKEN in .env.local first.")
  process.exit(1)
}

const response = await fetch(`${site.url}/api/health`, {
  headers: { Authorization: `Bearer ${token}` },
})
if (!response.ok) {
  console.error(`${site.url}/api/health: ${response.status}`)
  process.exit(1)
}

const today = (await response.json()) as HealthToday | null
if (!today?.date) {
  console.log("Nothing to pull: the phone hasn't sent any numbers yet.")
  process.exit(0)
}

const previous = await readFile(FILE, "utf8")
  .then((text) => JSON.parse(text) as HealthToday)
  .catch(() => null)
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

// en-CA writes dates as YYYY-MM-DD, like the summary's date
const todayInLondon = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/London",
}).format(new Date())
const metrics = Object.keys(today.metrics)
const { sleep } = today

const rows: Array<[string, string]> = [
  [
    "Day",
    `${day.format(new Date(`${today.date}T12:00:00Z`))}${
      today.date === todayInLondon
        ? " (today)"
        : " (not today, so /stats hides it until the next export)"
    }`,
  ],
  [
    "Exported",
    `${time.format(new Date(today.updatedAt))} London, ${ago(today.updatedAt)}`,
  ],
  [
    "Since last pull",
    !previous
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
console.log(`Pulled health numbers from ${site.url} into ${FILE}\n`)
for (const [label, value] of rows) {
  console.log(`  ${label.padEnd(width)}  ${value}`)
}
