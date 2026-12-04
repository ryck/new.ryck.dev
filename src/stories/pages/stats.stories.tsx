import type { Meta, StoryObj } from "@storybook/tanstack-react"
import {
  flightStats,
  gitHubStats,
  healthToday,
  npmStats,
  spotifyStats,
} from "../../../.storybook/fixtures"
import { page } from "../../../.storybook/router"
import { mobile } from "../../../.storybook/scenarios"
import { experience } from "@/content/resume"
import { careerStats } from "@/lib/experience"
import { lifeStats } from "@/lib/life"
import type { HealthToday } from "@/lib/health"
import { getBlogStats } from "@/lib/posts"
import { Route } from "@/routes/stats"

// The stats page. GitHub, Spotify, npm, health and flights come from server functions, which
// Storybook mocks with the fixtures in .storybook/preview.tsx

const meta = {
  title: "Pages/Stats",
  parameters: { layout: "fullscreen", ...page(Route) },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const stats = (loader?: () => unknown): Story => ({
  parameters: page(Route, { loader }),
})

export const AllSources = stats()

/** Each source can fail on its own; the rest of the page still shows. */
export const SourcesDown = stats(() => ({
  life: lifeStats(new Date()),
  career: careerStats(experience, new Date()),
  blog: getBlogStats(),
  github: null,
  spotify: null,
  npm: null,
  health: null,
  flights: null,
}))

/** No GitHub token for streaks, and no Spotify listening history. */
export const WithoutExtras = stats(() => ({
  life: lifeStats(new Date()),
  career: careerStats(experience, new Date()),
  blog: getBlogStats(),
  github: { ...gitHubStats, contributions: null },
  spotify: { ...spotifyStats, recent: null },
  npm: npmStats,
  health: healthToday,
  flights: flightStats,
}))

/** Every source as usual, with a different day of health numbers. */
const withHealth = (health: HealthToday | null) =>
  stats(() => ({
    life: lifeStats(new Date()),
    career: careerStats(experience, new Date()),
    blog: getBlogStats(),
    github: gitHubStats,
    spotify: spotifyStats,
    npm: npmStats,
    health,
    flights: flightStats,
  }))

/** Just after waking: last night's sleep, and the day has barely started. */
export const HealthEarlyMorning = withHealth({
  ...healthToday,
  updatedAt: "2026-11-15T07:41:00Z",
  metrics: {
    steps: 212,
    distanceKm: 0.1,
    activeEnergyKcal: 18,
    basalEnergyKcal: 520,
    totalEnergyKcal: 538,
    heartRate: 66,
    restingHeartRate: 58,
    heartRateVariability: 51,
    bloodOxygenPercent: 97,
  },
  // A night without the readings the watch only takes some nights
  sleep: { ...healthToday.sleep!, metrics: { respiratoryRate: 14.2 } },
})

/** The watch was off overnight: the day's numbers, but no sleep. */
export const HealthNoSleep = withHealth({ ...healthToday, sleep: null })

/** Only the phone in a pocket: steps and walking, nothing from a watch. */
export const HealthPhoneOnly = withHealth({
  ...healthToday,
  metrics: {
    steps: 4380,
    distanceKm: 3.2,
    flightsClimbed: 4,
    walkingSpeedKmh: 4.6,
    stepLengthCm: 69,
    walkingAsymmetryPercent: 1.2,
  },
  sleep: null,
})

/** The first export of the day, with a single number in it. */
export const HealthSingleMetric = withHealth({
  ...healthToday,
  updatedAt: "2026-11-15T00:58:00Z",
  metrics: { steps: 37 },
  sleep: null,
})

/** Nothing sent yet today: the section is left out. */
export const HealthNotYetToday = withHealth(null)

export const Mobile: Story = { ...stats(), ...mobile }
