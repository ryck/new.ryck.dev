import { mkdir, readFile, writeFile } from "node:fs/promises"
import { get, put } from "@vercel/blob"

/** The latest delivery from the Health Data Export app, kept as it arrived. */
export type HealthDelivery = {
  receivedAt: string
  userAgent: string | null
  body: unknown
}

// Private, so the raw export is only readable with the store's token
const LAST_DELIVERY = "health/last.json"

// In dev without a Blob store, deliveries go to a gitignored file instead
const LOCAL_FILE = ".health/last.json"
const savesToFile = () =>
  import.meta.env.DEV &&
  !process.env.BLOB_READ_WRITE_TOKEN &&
  !process.env.BLOB_STORE_ID

/** One write per delivery: an hourly export stays inside Blob's free tier. */
export async function saveDelivery(delivery: HealthDelivery) {
  if (savesToFile()) {
    await mkdir(".health", { recursive: true })
    await writeFile(LOCAL_FILE, JSON.stringify(delivery, null, 2))
    console.info(`Health: saved delivery to ${LOCAL_FILE}`)
    return
  }
  await put(LAST_DELIVERY, JSON.stringify(delivery), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
  })
}

/** The latest delivery, or null before the first one arrives. */
export async function getLastDelivery(): Promise<HealthDelivery | null> {
  if (savesToFile()) {
    const text = await readFile(LOCAL_FILE, "utf8").catch(() => null)
    return text ? (JSON.parse(text) as HealthDelivery) : null
  }
  // Straight from storage, so a read never lags behind the last write
  const result = await get(LAST_DELIVERY, {
    access: "private",
    useCache: false,
  })
  if (!result || result.statusCode !== 200) return null
  return (await new Response(result.stream).json()) as HealthDelivery
}
