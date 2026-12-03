import { createServerFn } from "@tanstack/react-start"
import { setResponseHeader } from "@tanstack/react-start/server"

/** Long haul is 4,000 km or more, whichever the countries */
export const ROUTE_TYPES = ["domestic", "international", "longHaul"] as const
export type RouteType = (typeof ROUTE_TYPES)[number]

/** Totals of past flights, sent by `pnpm flights:push` from Flighty. */
export type Flights = {
  flights: number
  distanceKm: number
  hours: number
  airports: number
  airlines: number
  countries: number
  /** Both airports in the same country */
  domestic: number
  international: number
  /** 4,000 km or more */
  longHaul: number
  /** Year of the first flight */
  since: number | null
  topRoutes: Array<{ route: string; count: number }>
  topAirlines: Array<{ name: string; count: number }>
  topAirports: Array<{ iata: string; city: string; count: number }>
  /** Every country flown to or from, by landings there (ISO alpha-2 codes) */
  countryVisits: Array<{ code: string; name: string; count: number }>
  /** Every route flown, either way, by IATA code */
  routes: Array<{ from: string; to: string; count: number; type: RouteType }>
  /** Every airport in `routes`, for the map */
  airportLocations: Array<{
    iata: string
    city: string
    /** ISO alpha-2 country code */
    code: string
    longitude: number
    latitude: number
  }>
}

export type FlightStats = Flights & { updatedAt: string }

const TOTALS = [
  "flights",
  "distanceKm",
  "hours",
  "airports",
  "airlines",
  "countries",
  "domestic",
  "international",
  "longHaul",
] as const

const isCount = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0

/** Each row's text fields are strings and its count is a number. */
function rows<T extends { count: number }>(value: unknown, keys: string[]) {
  if (!Array.isArray(value)) return null
  const valid = value.every(
    (row) =>
      row &&
      isCount(row.count) &&
      keys.every((key) => typeof row[key] === "string")
  )
  // Only the known fields, so nothing else a sender adds gets stored
  return valid
    ? (value.map((row) =>
        Object.fromEntries(["count", ...keys].map((key) => [key, row[key]]))
      ) as T[])
    : null
}

/** Each airport has a code, a city and a place on the map. */
function locations(value: unknown): Flights["airportLocations"] | null {
  if (!Array.isArray(value)) return null
  const valid = value.every(
    (row) =>
      row &&
      typeof row.iata === "string" &&
      typeof row.city === "string" &&
      typeof row.code === "string" &&
      typeof row.longitude === "number" &&
      Math.abs(row.longitude) <= 180 &&
      typeof row.latitude === "number" &&
      Math.abs(row.latitude) <= 90
  )
  return valid
    ? value.map(({ iata, city, code, longitude, latitude }) => ({
        iata,
        city,
        code,
        longitude,
        latitude,
      }))
    : null
}

/** The totals in a POSTed body, or null if it isn't shaped like them. */
export function parseFlights(body: unknown): Flights | null {
  const data = body as Record<string, unknown> | null
  if (!data || typeof data !== "object") return null
  if (!TOTALS.every((key) => isCount(data[key]))) return null
  if (data.since !== null && !isCount(data.since)) return null

  const topRoutes = rows<Flights["topRoutes"][number]>(data.topRoutes, [
    "route",
  ])
  const topAirlines = rows<Flights["topAirlines"][number]>(data.topAirlines, [
    "name",
  ])
  const topAirports = rows<Flights["topAirports"][number]>(data.topAirports, [
    "iata",
    "city",
  ])
  const countryVisits = rows<Flights["countryVisits"][number]>(
    data.countryVisits,
    ["code", "name"]
  )
  const routeRows = rows<Flights["routes"][number]>(data.routes, [
    "from",
    "to",
    "type",
  ])
  const routes = routeRows?.every(({ type }) => ROUTE_TYPES.includes(type))
    ? routeRows
    : null
  const airportLocations = locations(data.airportLocations)
  if (
    !topRoutes ||
    !topAirlines ||
    !topAirports ||
    !countryVisits ||
    !routes ||
    !airportLocations
  ) {
    return null
  }

  return {
    flights: data.flights as number,
    distanceKm: data.distanceKm as number,
    hours: data.hours as number,
    airports: data.airports as number,
    airlines: data.airlines as number,
    countries: data.countries as number,
    domestic: data.domestic as number,
    international: data.international as number,
    longHaul: data.longHaul as number,
    since: data.since as number | null,
    topRoutes,
    topAirlines,
    topAirports,
    countryVisits,
    routes,
    airportLocations,
  }
}

/** The latest flight totals, or null before the first push. */
export const getFlightStats = createServerFn({ method: "GET" }).handler(
  async (): Promise<FlightStats | null> => {
    setResponseHeader(
      "Cache-Control",
      "public, s-maxage=3600, stale-while-revalidate=86400"
    )
    try {
      // Imported here so the Blob and file system code stays on the server
      const { getFlights, tagFlightsResponse } =
        await import("@/lib/flights-store")
      // Pages showing these numbers are cleared from the CDN on each push
      await tagFlightsResponse()
      return await getFlights()
    } catch (error) {
      console.error("Flights: couldn't read the totals", error)
      return null
    }
  }
)
