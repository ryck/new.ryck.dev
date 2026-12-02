/**
 * Reads past flights from the Flighty macOS app's database and POSTs the totals
 * to /api/flights for /stats. Only aggregates: no dates, flight numbers, seats,
 * booking references or upcoming flights. The queries are in
 * src/lib/flights-db.ts.
 *
 *   pnpm flights:push
 *   pnpm flights:push --local
 *
 * Also saves them to .flights/stats.json, where `pnpm dev` reads them without a
 * Blob store. --local stops there, so it works offline and needs no token.
 *
 * Sending needs FLIGHTS_WEBHOOK_TOKEN (in .env.local). FLIGHTS_API_URL sends
 * them elsewhere, such as the dev server.
 */
import { mkdir, writeFile } from "node:fs/promises"
import { homedir } from "node:os"
import { DatabaseSync } from "node:sqlite"
import { site } from "../src/content/site.ts"
import { readFlights } from "../src/lib/flights-db.ts"
import type { FlightStats } from "../src/lib/flights.ts"

const LOCAL = process.argv.includes("--local")
// Same file as src/lib/flights-store.ts reads in dev
const FILE = ".flights/stats.json"
const URL = process.env.FLIGHTS_API_URL ?? `${site.url}/api/flights`
const TOKEN = process.env.FLIGHTS_WEBHOOK_TOKEN
if (!LOCAL && !TOKEN) {
  console.error("Missing FLIGHTS_WEBHOOK_TOKEN (or use --local)")
  process.exit(1)
}
const DB =
  process.env.FLIGHTY_DB_PATH ??
  `${homedir()}/Library/Containers/com.flightyapp.flighty/Data/Documents/MainFlightyDatabase.db`

const db = new DatabaseSync(DB, { readOnly: true })

// The account signed in to Flighty on this Mac. The database also holds
// friends' flights, and guessing by who has the most of them can pick a friend
const owner = db
  .prepare(`SELECT remoteId AS userId FROM User WHERE remoteId IS NOT NULL`)
  .all() as Array<{ userId: string }>
if (owner.length !== 1) {
  console.error(
    `Expected one signed-in Flighty user, found ${owner.length}. Is Flighty signed in?`
  )
  process.exit(1)
}

const flights = readFlights(db, owner[0].userId)
db.close()

console.table({
  Flights: flights.flights,
  "Distance (km)": flights.distanceKm,
  Hours: flights.hours,
  Airports: flights.airports,
  Airlines: flights.airlines,
  Countries: flights.countries,
  Since: flights.since,
})

// Stamped here, as the endpoint does when it saves them
const saved: FlightStats = { ...flights, updatedAt: new Date().toISOString() }
await mkdir(".flights", { recursive: true })
await writeFile(FILE, `${JSON.stringify(saved, null, 2)}\n`)
console.log(`Saved to ${FILE}`)
if (LOCAL) process.exit(0)

const response = await fetch(URL, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${TOKEN}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify(flights),
})
if (!response.ok) {
  console.error(`${URL}: ${response.status} ${await response.text()}`)
  process.exit(1)
}
console.log(`Sent to ${URL}`)
