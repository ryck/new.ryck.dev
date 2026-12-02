/**
 * Reads past flights from the Flighty macOS app's database and POSTs the totals
 * to /api/flights for /stats. Only aggregates: no dates, flight numbers, seats,
 * booking references or upcoming flights. Queries follow
 * https://github.com/LukasHaas/flighty-mcp.
 *
 *   pnpm flights:push
 *
 * Needs FLIGHTS_WEBHOOK_TOKEN (in .env.local). FLIGHTS_API_URL sends them
 * elsewhere, such as the dev server.
 */
import { homedir } from "node:os"
import { DatabaseSync } from "node:sqlite"
import { site } from "../src/content/site.ts"
import type { Flights } from "../src/lib/flights.ts"

const URL = process.env.FLIGHTS_API_URL ?? `${site.url}/api/flights`
const TOKEN = process.env.FLIGHTS_WEBHOOK_TOKEN
if (!TOKEN) {
  console.error("Missing FLIGHTS_WEBHOOK_TOKEN")
  process.exit(1)
}
const DB =
  process.env.FLIGHTY_DB_PATH ??
  `${homedir()}/Library/Containers/com.flightyapp.flighty/Data/Documents/MainFlightyDatabase.db`
const TOP = 5

const db = new DatabaseSync(DB, { readOnly: true })

// The owner is in the most friend links, or failing that has the most flights
const owner = (db
  .prepare(
    `SELECT userId FROM (
       SELECT senderUserId AS userId FROM ConnectedFriendRelationship WHERE deleted IS NULL
       UNION ALL
       SELECT receiverUserId FROM ConnectedFriendRelationship WHERE deleted IS NULL
     ) GROUP BY userId ORDER BY COUNT(*) DESC LIMIT 1`
  )
  .get() ??
  db
    .prepare(
      `SELECT userId FROM UserFlight WHERE deleted IS NULL
       GROUP BY userId ORDER BY COUNT(*) DESC LIMIT 1`
    )
    .get()) as { userId: string } | undefined
if (!owner) {
  console.error("No flights in the Flighty database.")
  process.exit(1)
}

// The owner's flights that have taken off and weren't cancelled
const FLOWN = `
  FROM Flight f
  JOIN UserFlight uf ON f.id = uf.flightId
  JOIN Airport dep ON f.departureAirportId = dep.id
  JOIN Airport arr ON f.scheduledArrivalAirportId = arr.id
  JOIN Airline al ON f.airlineId = al.id
  WHERE uf.deleted IS NULL AND f.deleted IS NULL AND uf.userId = :owner
    AND NOT f.isCancelled
    AND f.departureScheduleGateOriginal < unixepoch()`
const params = { owner: owner.userId }

const totals = db
  .prepare(
    `SELECT
       COUNT(*) AS flights,
       SUM(f.distance) AS distanceKm,
       SUM(
         COALESCE(f.arrivalScheduleGateActual, f.arrivalScheduleGateOriginal)
         - COALESCE(f.departureScheduleGateActual, f.departureScheduleGateOriginal)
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
  SELECT dep.iata AS iata, dep.city AS city, dep.country AS country ${FLOWN}
  UNION ALL
  SELECT arr.iata, arr.city, arr.country ${FLOWN}`

const places = db
  .prepare(
    `SELECT COUNT(DISTINCT iata) AS airports, COUNT(DISTINCT country) AS countries
     FROM (${ends})`
  )
  .get(params) as { airports: number; countries: number }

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

db.close()

const flights: Flights = {
  flights: totals.flights,
  distanceKm: Math.round(totals.distanceKm ?? 0),
  hours: Math.round(totals.hours ?? 0),
  airports: places.airports,
  airlines: airlines.count,
  countries: places.countries,
  since: totals.since ? Number(totals.since) : null,
  topRoutes: topRoutes.map(({ a, b, count }) => ({
    route: `${a} ⇄ ${b}`,
    count,
  })),
  topAirlines: topAirlines.map((row) => ({ ...row })),
  topAirports: topAirports.map((row) => ({ ...row })),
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
