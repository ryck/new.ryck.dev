import { mkdir, readFile, writeFile } from "node:fs/promises"
import { get, put } from "@vercel/blob"
import { addCacheTag, dangerouslyDeleteByTag } from "@vercel/functions"
import type { FlightStats } from "@/lib/flights"

// Server only: where the webhook keeps the latest flight totals. Private, so
// only the server can read it with the store's credentials
const STATS = "flights/stats.json"

// In dev without a Blob store, the totals go to a gitignored file instead
const LOCAL_FILE = ".flights/stats.json"
const savesToFile = () =>
  import.meta.env.DEV &&
  !process.env.BLOB_READ_WRITE_TOKEN &&
  !process.env.BLOB_STORE_ID

// Tags every cached response with flight totals, so a new push can clear them
const CACHE_TAG = "flights"

/** Marks the current response as showing flight totals. */
export const tagFlightsResponse = () => addCacheTag(CACHE_TAG)

/** Drops cached pages with flight totals, so the next visitor sees the new ones. */
export const clearFlightsCache = () => dangerouslyDeleteByTag(CACHE_TAG)

export async function saveFlights(stats: FlightStats) {
  if (savesToFile()) {
    await mkdir(".flights", { recursive: true })
    await writeFile(LOCAL_FILE, JSON.stringify(stats, null, 2))
    return
  }
  await put(STATS, JSON.stringify(stats), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
  })
}

/** The latest totals, or null before the first push. */
export async function getFlights(): Promise<FlightStats | null> {
  if (savesToFile()) {
    const text = await readFile(LOCAL_FILE, "utf8").catch(() => null)
    return text ? (JSON.parse(text) as FlightStats) : null
  }
  // Straight from storage, so a read never lags behind the last write
  const result = await get(STATS, { access: "private", useCache: false })
  if (!result || result.statusCode !== 200) return null
  return (await new Response(result.stream).json()) as FlightStats
}
