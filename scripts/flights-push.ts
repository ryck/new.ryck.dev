/**
 * Reads past flights from the Flighty macOS app's database and POSTs the totals
 * to /api/flights for /stats. Only aggregates: no dates, flight numbers, seats,
 * booking references or upcoming flights. Queries follow
 * https://github.com/LukasHaas/flighty-mcp.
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
import type { FlightStats, Flights } from "../src/lib/flights.ts"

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
const TOP = 5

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

// Flights the owner was on (not just tracking, such as someone they're
// picking up) that have taken off and weren't cancelled
const FLOWN = `
  FROM Flight f
  JOIN UserFlight uf ON f.id = uf.flightId
  JOIN Airport dep ON f.departureAirportId = dep.id
  JOIN Airport arr ON f.scheduledArrivalAirportId = arr.id
  JOIN Airline al ON f.airlineId = al.id
  WHERE uf.deleted IS NULL AND f.deleted IS NULL AND uf.userId = :owner
    AND uf.isMyFlight
    AND NOT f.isCancelled
    AND f.departureScheduleGateOriginal < unixepoch()`
const params = { owner: owner[0].userId }

const totals = db
  .prepare(
    `SELECT
       COUNT(*) AS flights,
       SUM(f.distance) AS distanceKm,
       -- Gate to gate: actual, else Flighty's estimate, else scheduled, which
       -- matches the app's Flighty Passport
       SUM(
         COALESCE(f.arrivalScheduleGateActual, f.arrivalScheduleGateEstimated,
           f.arrivalScheduleGateOriginal)
         - COALESCE(f.departureScheduleGateActual,
           f.departureScheduleGateEstimated, f.departureScheduleGateOriginal)
       ) / 3600.0 AS hours,
       MIN(strftime('%Y', f.departureScheduleGateOriginal, 'unixepoch')) AS since
     ${FLOWN}`
  )
  .get(params) as {
  flights: number
  distanceKm: number | null
  hours: number | null
  since: string | null
}

// Both ends of every flight, for airport and country counts
const ends = `
  SELECT dep.iata AS iata, dep.city AS city, dep.country AS country,
    dep.countryCode AS code, 0 AS arrival ${FLOWN}
  UNION ALL
  SELECT arr.iata, arr.city, arr.country, arr.countryCode, 1 ${FLOWN}`

const places = db
  .prepare(
    `SELECT COUNT(DISTINCT iata) AS airports, COUNT(DISTINCT country) AS countries
     FROM (${ends})`
  )
  .get(params) as { airports: number; countries: number }

// Long haul from 4,000 km, a common airline cut-off
const LONG_HAUL_KM = 4000
const types = db
  .prepare(
    `SELECT
       SUM(UPPER(dep.countryCode) = UPPER(arr.countryCode)) AS domestic,
       SUM(UPPER(dep.countryCode) != UPPER(arr.countryCode)) AS international,
       SUM(f.distance >= ${LONG_HAUL_KM}) AS longHaul
     ${FLOWN}`
  )
  .get(params) as {
  domestic: number | null
  international: number | null
  longHaul: number | null
}

const airlines = db
  .prepare(`SELECT COUNT(DISTINCT al.id) AS count ${FLOWN}`)
  .get(params) as { count: number }

const topAirlines = db
  .prepare(
    `SELECT al.name AS name, COUNT(*) AS count ${FLOWN}
     GROUP BY al.id ORDER BY count DESC, name LIMIT ${TOP}`
  )
  .all(params) as Flights["topAirlines"]

// Either direction counts as the same route
const topRoutes = db
  .prepare(
    `SELECT MIN(dep.iata, arr.iata) AS a, MAX(dep.iata, arr.iata) AS b, COUNT(*) AS count
     ${FLOWN}
     GROUP BY a, b ORDER BY count DESC, a, b LIMIT ${TOP}`
  )
  .all(params) as Array<{ a: string; b: string; count: number }>

// Visits: every take-off and landing
const topAirports = db
  .prepare(
    `SELECT iata, city, COUNT(*) AS count FROM (${ends})
     GROUP BY iata ORDER BY count DESC, iata LIMIT ${TOP}`
  )
  .all(params) as Flights["topAirports"]

// Visits: landings in each country, so a round trip is one visit each way.
// Countries only flown out of are kept, with none
const countryVisits = db
  .prepare(
    `SELECT UPPER(code) AS code, country AS name, SUM(arrival) AS count
     FROM (${ends})
     GROUP BY UPPER(code) ORDER BY count DESC, name`
  )
  .all(params) as Flights["countryVisits"]

db.close()

const flights: Flights = {
  flights: totals.flights,
  distanceKm: Math.round(totals.distanceKm ?? 0),
  hours: Math.round(totals.hours ?? 0),
  airports: places.airports,
  airlines: airlines.count,
  domestic: types.domestic ?? 0,
  international: types.international ?? 0,
  longHaul: types.longHaul ?? 0,
  countries: places.countries,
  since: totals.since ? Number(totals.since) : null,
  topRoutes: topRoutes.map(({ a, b, count }) => ({
    route: `${a} ⇄ ${b}`,
    count,
  })),
  topAirlines: topAirlines.map((row) => ({ ...row })),
  topAirports: topAirports.map((row) => ({ ...row })),
  countryVisits: countryVisits.map((row) => ({ ...row })),
}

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
