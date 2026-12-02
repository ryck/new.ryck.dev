import { describe, expect, it } from "vitest"
import { parseFlights } from "@/lib/flights"

// Shaped like what `pnpm flights:push` sends, with made-up numbers
const body = {
  flights: 12,
  distanceKm: 18_400,
  hours: 31,
  airports: 6,
  airlines: 3,
  countries: 4,
  domestic: 2,
  international: 10,
  longHaul: 1,
  since: 2019,
  topRoutes: [{ route: "LHR ⇄ MAD", count: 5 }],
  topAirlines: [{ name: "Iberia", count: 7 }],
  topAirports: [{ iata: "LHR", city: "London", count: 8 }],
  countryVisits: [{ code: "ES", name: "Spain", count: 6 }],
}

describe("parseFlights", () => {
  it("keeps the totals and top lists", () => {
    expect(parseFlights(body)).toEqual(body)
  })

  it("drops fields it doesn't know", () => {
    const parsed = parseFlights({
      ...body,
      pnr: "ABC123",
      topRoutes: [{ route: "LHR ⇄ MAD", count: 5, seat: "12A" }],
    })
    expect(parsed).not.toHaveProperty("pnr")
    expect(parsed?.topRoutes).toEqual([{ route: "LHR ⇄ MAD", count: 5 }])
  })

  it("accepts no first year", () => {
    expect(parseFlights({ ...body, since: null })?.since).toBeNull()
  })

  it.each([
    ["not an object", "nope"],
    ["a missing total", { ...body, hours: undefined }],
    ["a negative total", { ...body, flights: -1 }],
    ["a list that isn't one", { ...body, topAirlines: {} }],
    ["a row without a count", { ...body, topRoutes: [{ route: "LHR ⇄ MAD" }] }],
    ["no countries", { ...body, countryVisits: undefined }],
  ])("rejects %s", (_, value) => {
    expect(parseFlights(value)).toBeNull()
  })
})
