/**
 * Copies today's health numbers from the live site into .health/today.json,
 * where `pnpm dev` reads them, as the phone can't reach the dev server.
 *
 *   pnpm health:pull
 *
 * Needs HEALTH_WEBHOOK_TOKEN in .env.local, the same token the phone sends.
 */
import { mkdir, writeFile } from "node:fs/promises"
import { site } from "../src/content/site.ts"
import type { HealthToday } from "../src/lib/health.ts"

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

await mkdir(".health", { recursive: true })
await writeFile(".health/today.json", JSON.stringify(today, null, 2))
console.log(
  `Saved ${today.date}, sent at ${today.updatedAt}, to .health/today.json`
)
