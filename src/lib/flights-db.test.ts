import { DatabaseSync } from "node:sqlite"
import { beforeEach, describe, expect, it } from "vitest"
import { readFlights } from "@/lib/flights-db"

// The parts of Flighty's schema the queries read, with made-up flights
const SCHEMA = `
  CREATE TABLE Airport (
    id TEXT, iata TEXT, city TEXT, country TEXT, countryCode TEXT,
    latitude REAL, longitude REAL
  );
  CREATE TABLE Airline (id TEXT, name TEXT);
  CREATE TABLE Flight (
    id TEXT, departureAirportId TEXT, scheduledArrivalAirportId TEXT,
    airlineId TEXT, distance REAL, isCancelled INTEGER, deleted INTEGER,
    departureScheduleGateOriginal INTEGER, departureScheduleGateEstimated INTEGER,
    departureScheduleGateActual INTEGER, arrivalScheduleGateOriginal INTEGER,
    arrivalScheduleGateEstimated INTEGER, arrivalScheduleGateActual INTEGER
  );
  CREATE TABLE UserFlight (userId TEXT, flightId TEXT, isMyFlight INTEGER, deleted INTEGER);
  -- No estimated times on flights added by hand
  CREATE TABLE ManualFlight (
    id TEXT, departureAirportId TEXT, scheduledArrivalAirportId TEXT,
    airlineId TEXT, distance REAL, isCancelled INTEGER, deleted INTEGER,
    departureScheduleGateOriginal INTEGER, departureScheduleGateActual INTEGER,
    arrivalScheduleGateOriginal INTEGER, arrivalScheduleGateActual INTEGER
  );
  CREATE TABLE UserManualFlight (userId TEXT, flightId TEXT, isMyFlight INTEGER, deleted INTEGER);
`

const ME = "me"
const FRIEND = "friend"
const hour = 3600
// Long past, and safely in the future, as Unix timestamps
const past = Date.UTC(2020, 5, 1) / 1000
const future = Math.floor(Date.now() / 1000) + 30 * 24 * hour

type Times = {
  departs: number
  actual?: [number, number]
  estimated?: [number, number]
  scheduled: [number, number]
}

let db: DatabaseSync

/** A flight from Flighty's own data, linked to a user. */
function flight(
  id: string,
  [from, to, distance]: [string, string, number],
  { departs, actual, estimated, scheduled }: Times,
  link: { userId: string; isMyFlight?: number; deleted?: number },
  isCancelled = 0
) {
  db.prepare(
    `INSERT INTO Flight VALUES (?, ?, ?, 'al-1', ?, ?, NULL, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    from,
    to,
    distance,
    isCancelled,
    departs + scheduled[0],
    estimated ? departs + estimated[0] : null,
    actual ? departs + actual[0] : null,
    departs + scheduled[1],
    estimated ? departs + estimated[1] : null,
    actual ? departs + actual[1] : null
  )
  db.prepare(`INSERT INTO UserFlight VALUES (?, ?, ?, ?)`).run(
    link.userId,
    id,
    link.isMyFlight ?? 1,
    link.deleted ?? null
  )
}

/** A flight added by hand, linked to a user. Flighty leaves isMyFlight at 0. */
function manualFlight(
  id: string,
  [from, to, distance]: [string, string, number],
  { departs, actual, scheduled }: Times,
  link: { userId: string; deleted?: number },
  {
    isCancelled = 0,
    deleted = null,
  }: { isCancelled?: number; deleted?: number | null } = {}
) {
  db.prepare(
    `INSERT INTO ManualFlight VALUES (?, ?, ?, 'al-2', ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    from,
    to,
    distance,
    isCancelled,
    deleted,
    departs + scheduled[0],
    actual ? departs + actual[0] : null,
    departs + scheduled[1],
    actual ? departs + actual[1] : null
  )
  db.prepare(`INSERT INTO UserManualFlight VALUES (?, ?, 0, ?)`).run(
    link.userId,
    id,
    link.deleted ?? null
  )
}

const LHR_MAD: [string, string, number] = ["lhr", "mad", 1264]
const LHR_JFK: [string, string, number] = ["lhr", "jfk", 5540]

beforeEach(() => {
  db = new DatabaseSync(":memory:")
  db.exec(SCHEMA)
  db.exec(`
    INSERT INTO Airport VALUES
      ('lhr', 'LHR', 'London', 'United Kingdom', 'GB', 51.4700223, -0.4542955),
      ('mad', 'MAD', 'Madrid', 'Spain', 'ES', 40.4719, -3.5626),
      ('jfk', 'JFK', 'New York', 'United States', 'US', 40.6413, -73.7781);
    INSERT INTO Airline VALUES ('al-1', 'Iberia'), ('al-2', 'British Airways');
  `)

  // Mine, from Flighty: 2.5 h gate to gate, from its actual times
  flight(
    "f-1",
    LHR_MAD,
    {
      departs: past,
      scheduled: [0, 2 * hour],
      estimated: [0, 2.25 * hour],
      actual: [0, 2.5 * hour],
    },
    { userId: ME }
  )

  // Mine, added by hand a year earlier: 7.5 h, from its actual times
  manualFlight(
    "m-1",
    LHR_JFK,
    {
      departs: past - 365 * 24 * hour,
      scheduled: [0, 8 * hour],
      actual: [0, 7.5 * hour],
    },
    { userId: ME }
  )
})

describe("readFlights", () => {
  it("counts flights added by hand alongside Flighty's own, once each", () => {
    const flights = readFlights(db, ME)
    expect(flights).toMatchObject({
      flights: 2,
      distanceKm: 1264 + 5540,
      hours: 10,
      airports: 3,
      airlines: 2,
      countries: 3,
      domestic: 0,
      international: 2,
      longHaul: 1,
      since: 2019,
    })
    expect(flights.topRoutes).toEqual([
      { route: "JFK ⇄ LHR", count: 1 },
      { route: "LHR ⇄ MAD", count: 1 },
    ])
  })

  it("lists every route and where its airports are, for the map", () => {
    const flights = readFlights(db, ME)
    expect(flights.routes).toEqual([
      { from: "JFK", to: "LHR", count: 1, type: "longHaul" },
      { from: "LHR", to: "MAD", count: 1, type: "international" },
    ])
    expect(flights.airportLocations).toEqual([
      {
        iata: "JFK",
        city: "New York",
        code: "US",
        longitude: -73.78,
        latitude: 40.64,
      },
      {
        iata: "LHR",
        city: "London",
        code: "GB",
        longitude: -0.45,
        latitude: 51.47,
      },
      {
        iata: "MAD",
        city: "Madrid",
        code: "ES",
        longitude: -3.56,
        latitude: 40.47,
      },
    ])
  })

  it("uses scheduled times for a flight added by hand without actual ones", () => {
    db.exec(
      `UPDATE ManualFlight SET departureScheduleGateActual = NULL, arrivalScheduleGateActual = NULL`
    )
    // 2.5 h plus the scheduled 8 h
    expect(readFlights(db, ME).hours).toBe(11)
  })

  it("prefers Flighty's estimate to the schedule on its own flights", () => {
    db.exec(
      `UPDATE Flight SET departureScheduleGateActual = NULL, arrivalScheduleGateActual = NULL`
    )
    // The estimated 2.25 h plus 7.5 h, rounded
    expect(readFlights(db, ME).hours).toBe(10)
  })

  it("leaves out flights that aren't mine or didn't happen", () => {
    const times = { departs: past, scheduled: [0, hour] as [number, number] }
    flight("f-friend", LHR_MAD, times, { userId: FRIEND })
    flight("f-tracked", LHR_MAD, times, { userId: ME, isMyFlight: 0 })
    flight("f-unlinked", LHR_MAD, times, { userId: ME, deleted: 1 })
    flight("f-cancelled", LHR_MAD, times, { userId: ME }, 1)
    flight("f-future", LHR_MAD, { ...times, departs: future }, { userId: ME })
    manualFlight("m-friend", LHR_JFK, times, { userId: FRIEND })
    manualFlight("m-unlinked", LHR_JFK, times, { userId: ME, deleted: 1 })
    manualFlight("m-deleted", LHR_JFK, times, { userId: ME }, { deleted: 1 })
    manualFlight(
      "m-cancelled",
      LHR_JFK,
      times,
      { userId: ME },
      { isCancelled: 1 }
    )
    manualFlight(
      "m-future",
      LHR_JFK,
      { ...times, departs: future },
      { userId: ME }
    )

    expect(readFlights(db, ME)).toMatchObject({
      flights: 2,
      distanceKm: 1264 + 5540,
      hours: 10,
    })
  })

  it("is all zeros for someone with no flights", () => {
    expect(readFlights(db, "nobody")).toMatchObject({
      flights: 0,
      distanceKm: 0,
      hours: 0,
      airports: 0,
      since: null,
      topRoutes: [],
    })
  })
})
