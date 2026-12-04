import type { FlightStats } from "../src/lib/flights"
import type { HealthToday } from "../src/lib/health"
import type { NowPlaying, SpotifyStats } from "../src/lib/spotify"
import type { GitHubStats, NpmStats } from "../src/lib/stats"

// Sample data for stories, shaped like what the site's APIs return. Images
// are local, so stories work offline

const art = "/avatar.jpg"

/** A made-up but stable day-by-day contribution history between two dates. */
function sampleDays(from: string, to: string) {
  const days: Array<{ date: string; count: number }> = []
  for (
    let day = new Date(from), i = 0;
    day <= new Date(to);
    day.setUTCDate(day.getUTCDate() + 1), i++
  ) {
    const weekend = day.getUTCDay() % 6 === 0
    const count = (i * 7919) % 13
    days.push({
      date: day.toISOString().slice(0, 10),
      count: weekend ? count % 3 : count > 3 ? count : 0,
    })
  }
  return days
}

export const nowPlaying: NowPlaying = {
  title: "Everything In Its Right Place",
  artists: "Radiohead",
  album: "Kid A",
  albumArt: art,
  url: "https://open.spotify.com/",
}

export const gitHubStats: GitHubStats = {
  publicRepos: 74,
  followers: 112,
  stars: 389,
  forks: 61,
  commits: 4213,
  languages: [
    { name: "TypeScript", repos: 21 },
    { name: "JavaScript", repos: 18 },
    { name: "PHP", repos: 9 },
    { name: "CSS", repos: 6 },
  ],
  topRepos: [
    { name: "MMM-Mobile", stars: 120, url: "https://github.com/ryck" },
    { name: "rtk-query-devtools", stars: 84, url: "https://github.com/ryck" },
    { name: "MMM-TFL-Arrivals", stars: 41, url: "https://github.com/ryck" },
  ],
  site: { commits: 197, createdAt: "2026-11-11T03:09:43Z" },
  contributions: {
    year: 2026,
    streaks: { current: 6, longest: 23 },
    busiestDay: { date: "2026-03-12", count: 41 },
    days: sampleDays("2025-11-16", "2026-11-15"),
  },
}

export const npmStats: NpmStats = { week: 312, month: 1408, year: 15_220 }

const tracks = [
  ["Everything In Its Right Place", "Radiohead"],
  ["Teardrop", "Massive Attack"],
  ["Windowlicker", "Aphex Twin"],
  ["Roygbiv", "Boards of Canada"],
  ["Svefn-g-englar", "Sigur Rós"],
].map(([title, artists]) => ({
  title: title ?? "",
  artists: artists ?? "",
  url: "https://open.spotify.com/",
  albumArt: art,
}))

const artists = [
  "Radiohead",
  "Massive Attack",
  "Aphex Twin",
  "Boards of Canada",
  "Sigur Rós",
].map((name) => ({ name, url: "https://open.spotify.com/", image: art }))

const top = { artists, tracks }

export const spotifyStats: SpotifyStats = {
  top: { short_term: top, medium_term: top, long_term: top },
  recent: tracks.map((track, index) => ({
    ...track,
    playedAt: new Date(Date.UTC(2026, 10, 14, 18 - index)).toISOString(),
  })),
}

export const healthToday: HealthToday = {
  date: "2026-11-15",
  updatedAt: "2026-11-15T12:08:37Z",
  metrics: {
    steps: 6214,
    distanceKm: 4.6,
    activeEnergyKcal: 412,
    basalEnergyKcal: 1610,
    totalEnergyKcal: 2022,
    exerciseMinutes: 24,
    flightsClimbed: 7,
    daylightMinutes: 38,
    walkingSpeedKmh: 4.8,
    stepLengthCm: 71,
    walkingAsymmetryPercent: 0.8,
    heartRate: 74,
    restingHeartRate: 61,
    walkingHeartRate: 96,
    heartRateVariability: 43,
    bloodOxygenPercent: 97.5,
  },
  sleep: {
    start: "2026-11-14T23:12:00Z",
    end: "2026-11-15T06:58:00Z",
    minutes: 446,
    deepMinutes: 52,
    remMinutes: 98,
    coreMinutes: 296,
    awakeMinutes: 20,
    heartRate: 58,
    metrics: {
      respiratoryRate: 14.2,
      wristTemperature: 35.6,
      breathingDisturbances: 3.1,
    },
  },
}

export const flightStats: FlightStats = {
  updatedAt: "2026-11-15T12:08:37Z",
  flights: 120,
  distanceKm: 214_380,
  hours: 362,
  airports: 41,
  airlines: 22,
  countries: 19,
  domestic: 14,
  international: 106,
  longHaul: 9,
  since: 2010,
  topRoutes: [
    { route: "LHR ⇄ MAD", count: 18 },
    { route: "LGW ⇄ BCN", count: 9 },
    { route: "LHR ⇄ JFK", count: 6 },
    { route: "STN ⇄ OPO", count: 4 },
    { route: "LGW ⇄ LIS", count: 3 },
  ],
  topAirlines: [
    { name: "Iberia", count: 31 },
    { name: "British Airways", count: 24 },
    { name: "EasyJet", count: 15 },
    { name: "Ryanair", count: 11 },
    { name: "TAP Air Portugal", count: 6 },
  ],
  topAirports: [
    { iata: "LHR", city: "London", count: 52 },
    { iata: "MAD", city: "Madrid", count: 40 },
    { iata: "LGW", city: "London", count: 23 },
    { iata: "BCN", city: "Barcelona", count: 14 },
    { iata: "JFK", city: "New York", count: 12 },
  ],
  countryVisits: [
    { code: "ES", name: "Spain", count: 34 },
    { code: "GB", name: "United Kingdom", count: 30 },
    { code: "US", name: "United States", count: 8 },
    { code: "PT", name: "Portugal", count: 6 },
    { code: "FR", name: "France", count: 4 },
    { code: "IT", name: "Italy", count: 3 },
    { code: "DE", name: "Germany", count: 2 },
    { code: "JP", name: "Japan", count: 1 },
  ],
  routes: [
    { from: "LHR", to: "MAD", count: 18, type: "international" },
    { from: "BCN", to: "LGW", count: 9, type: "international" },
    { from: "JFK", to: "LHR", count: 6, type: "longHaul" },
    { from: "OPO", to: "STN", count: 4, type: "international" },
    { from: "LGW", to: "LIS", count: 3, type: "international" },
  ],
  airportLocations: [
    {
      iata: "BCN",
      city: "Barcelona",
      code: "ES",
      longitude: 2.08,
      latitude: 41.3,
    },
    {
      iata: "JFK",
      city: "New York",
      code: "US",
      longitude: -73.78,
      latitude: 40.64,
    },
    {
      iata: "LGW",
      city: "London",
      code: "GB",
      longitude: -0.19,
      latitude: 51.15,
    },
    {
      iata: "LHR",
      city: "London",
      code: "GB",
      longitude: -0.45,
      latitude: 51.47,
    },
    {
      iata: "LIS",
      city: "Lisbon",
      code: "PT",
      longitude: -9.14,
      latitude: 38.77,
    },
    {
      iata: "MAD",
      city: "Madrid",
      code: "ES",
      longitude: -3.57,
      latitude: 40.47,
    },
    {
      iata: "OPO",
      city: "Porto",
      code: "PT",
      longitude: -8.68,
      latitude: 41.24,
    },
    {
      iata: "STN",
      city: "London",
      code: "GB",
      longitude: 0.24,
      latitude: 51.89,
    },
  ],
}
