import type { DatabaseSync } from "node:sqlite"
import type { Flights } from "@/lib/flights"

// Script only: reads the Flighty macOS app's database for `pnpm flights:push`.
// Queries follow https://github.com/LukasHaas/flighty-mcp

const TOP = 5
// Long haul from 4,000 km, a common airline cut-off
const LONG_HAUL_KM = 4000

// Flights the owner was on (not just tracking, such as someone they're
// picking up) that have taken off and weren't cancelled. Flighty keeps flights
// added by hand, usually old ones, in tables of their own, so both are read,
// with the same column names. Flighty leaves isMyFlight at 0 on flights added
// by hand but still counts them in its Flighty Passport, so they aren't
// filtered on it. Gate to gate is actual, else Flighty's estimate, else
// scheduled, which matches the Passport; flights added by hand have no estimate.
const SOURCES = `
  SELECT f.departureAirportId, f.scheduledArrivalAirportId AS arrivalAirportId,
    f.airlineId, f.distance, f.departureScheduleGateOriginal AS departs,
    COALESCE(f.arrivalScheduleGateActual, f.arrivalScheduleGateEstimated,
      f.arrivalScheduleGateOriginal)
    - COALESCE(f.departureScheduleGateActual, f.departureScheduleGateEstimated,
      f.departureScheduleGateOriginal) AS seconds
  FROM Flight f
  JOIN UserFlight uf ON uf.flightId = f.id
  WHERE uf.deleted IS NULL AND f.deleted IS NULL AND uf.userId = :owner
    AND uf.isMyFlight
    AND NOT f.isCancelled
    AND f.departureScheduleGateOriginal < unixepoch()
  UNION ALL
  SELECT m.departureAirportId, m.scheduledArrivalAirportId, m.airlineId,
    m.distance, m.departureScheduleGateOriginal,
    COALESCE(m.arrivalScheduleGateActual, m.arrivalScheduleGateOriginal)
    - COALESCE(m.departureScheduleGateActual, m.departureScheduleGateOriginal)
  FROM ManualFlight m
  JOIN UserManualFlight umf ON umf.flightId = m.id
  WHERE umf.deleted IS NULL AND m.deleted IS NULL AND umf.userId = :owner
    AND NOT m.isCancelled
    AND m.departureScheduleGateOriginal < unixepoch()`

const FLOWN = `
  FROM (${SOURCES}) f
  JOIN Airport dep ON f.departureAirportId = dep.id
  JOIN Airport arr ON f.arrivalAirportId = arr.id
  JOIN Airline al ON f.airlineId = al.id`

// Both ends of every flight, for airport and country counts
const ENDS = `
  SELECT dep.iata AS iata, dep.city AS city, dep.country AS country,
    dep.countryCode AS code, dep.longitude AS longitude,
    dep.latitude AS latitude, 0 AS arrival ${FLOWN}
  UNION ALL
  SELECT arr.iata, arr.city, arr.country, arr.countryCode, arr.longitude,
    arr.latitude, 1 ${FLOWN}`

/** The owner's totals: aggregates only, no dates, flight numbers or seats. */
export function readFlights(db: DatabaseSync, owner: string): Flights {
  const params = { owner }

  const totals = db
    .prepare(
      `SELECT
         COUNT(*) AS flights,
         SUM(f.distance) AS distanceKm,
         SUM(f.seconds) / 3600.0 AS hours,
         MIN(strftime('%Y', f.departs, 'unixepoch')) AS since
       ${FLOWN}`
    )
    .get(params) as {
    flights: number
    distanceKm: number | null
    hours: number | null
    since: string | null
  }

  const places = db
    .prepare(
      `SELECT COUNT(DISTINCT iata) AS airports, COUNT(DISTINCT country) AS countries
       FROM (${ENDS})`
    )
    .get(params) as { airports: number; countries: number }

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

  // Either direction counts as the same route. All of them, for the map
  const routes = db
    .prepare(
      `SELECT MIN(dep.iata, arr.iata) AS a, MAX(dep.iata, arr.iata) AS b,
         COUNT(*) AS count,
         CASE
           WHEN MAX(f.distance) >= ${LONG_HAUL_KM} THEN 'longHaul'
           WHEN UPPER(dep.countryCode) = UPPER(arr.countryCode) THEN 'domestic'
           ELSE 'international'
         END AS type
       ${FLOWN}
       GROUP BY a, b ORDER BY count DESC, a, b`
    )
    .all(params) as Array<{
    a: string
    b: string
    count: number
    type: Flights["routes"][number]["type"]
  }>
  const topRoutes = routes.slice(0, TOP)

  // Where each airport is, for the map, to about a kilometre
  const airportLocations = db
    .prepare(
      `SELECT iata, city, UPPER(code) AS code, ROUND(longitude, 2) AS longitude,
         ROUND(latitude, 2) AS latitude
       FROM (${ENDS})
       GROUP BY iata ORDER BY iata`
    )
    .all(params) as Flights["airportLocations"]

  // Visits: every take-off and landing
  const topAirports = db
    .prepare(
      `SELECT iata, city, COUNT(*) AS count FROM (${ENDS})
       GROUP BY iata ORDER BY count DESC, iata LIMIT ${TOP}`
    )
    .all(params) as Flights["topAirports"]

  // Visits: landings in each country, so a round trip is one visit each way.
  // Countries only flown out of are kept, with none
  const countryVisits = db
    .prepare(
      `SELECT UPPER(code) AS code, country AS name, SUM(arrival) AS count
       FROM (${ENDS})
       GROUP BY UPPER(code) ORDER BY count DESC, name`
    )
    .all(params) as Flights["countryVisits"]

  return {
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
    // Plain objects, rather than the rows node:sqlite returns
    topAirlines: topAirlines.map((row) => ({ ...row })),
    topAirports: topAirports.map((row) => ({ ...row })),
    countryVisits: countryVisits.map((row) => ({ ...row })),
    routes: routes.map(({ a, b, count, type }) => ({
      from: a,
      to: b,
      count,
      type,
    })),
    airportLocations: airportLocations.map((row) => ({ ...row })),
  }
}
