import { createServerFn } from "@tanstack/react-start"
import { setResponseHeader } from "@tanstack/react-start/server"

/** Converts a HealthKit value to the unit the page shows. */
type Metric = { id: string; convert?: (value: number) => number }

// Daily totals and averages, by HealthKit's identifier for each
const dailyMetrics = {
  steps: { id: "HKQuantityTypeIdentifierStepCount" },
  distanceKm: {
    id: "HKQuantityTypeIdentifierDistanceWalkingRunning",
    convert: (meters) => meters / 1000,
  },
  activeEnergyKcal: { id: "HKQuantityTypeIdentifierActiveEnergyBurned" },
  basalEnergyKcal: { id: "HKQuantityTypeIdentifierBasalEnergyBurned" },
  totalEnergyKcal: { id: "derived.totalEnergyBurned" },
  exerciseMinutes: { id: "HKQuantityTypeIdentifierAppleExerciseTime" },
  flightsClimbed: { id: "HKQuantityTypeIdentifierFlightsClimbed" },
  daylightMinutes: { id: "HKQuantityTypeIdentifierTimeInDaylight" },
  walkingSpeedKmh: {
    id: "HKQuantityTypeIdentifierWalkingSpeed",
    convert: (metersPerSecond) => metersPerSecond * 3.6,
  },
  stepLengthCm: {
    id: "HKQuantityTypeIdentifierWalkingStepLength",
    convert: (meters) => meters * 100,
  },
  // Percentages come as fractions: 0.98 is 98%
  walkingAsymmetryPercent: {
    id: "HKQuantityTypeIdentifierWalkingAsymmetryPercentage",
    convert: (fraction) => fraction * 100,
  },
  heartRate: { id: "HKQuantityTypeIdentifierHeartRate" },
  restingHeartRate: { id: "HKQuantityTypeIdentifierRestingHeartRate" },
  walkingHeartRate: { id: "HKQuantityTypeIdentifierWalkingHeartRateAverage" },
  heartRateVariability: {
    id: "HKQuantityTypeIdentifierHeartRateVariabilitySDNN",
  },
  bloodOxygenPercent: {
    id: "HKQuantityTypeIdentifierOxygenSaturation",
    convert: (fraction) => fraction * 100,
  },
} satisfies Record<string, Metric>

// Measured while asleep, so they belong to a night rather than a day
const nightMetrics = {
  respiratoryRate: { id: "HKQuantityTypeIdentifierRespiratoryRate" },
  wristTemperature: {
    id: "HKQuantityTypeIdentifierAppleSleepingWristTemperature",
  },
  breathingDisturbances: {
    id: "HKQuantityTypeIdentifierAppleSleepingBreathingDisturbances",
  },
} satisfies Record<string, Metric>

export type HealthMetric = keyof typeof dailyMetrics
export type NightMetric = keyof typeof nightMetrics

/** One day of Apple Health numbers, from the Health Data Export app. */
export type HealthToday = {
  /** The day the numbers are for, in London: "2026-11-15". */
  date: string
  /** When the phone sent them. */
  updatedAt: string
  /** Each metric the phone measured today, in the unit its name ends with. */
  metrics: Partial<Record<HealthMetric, number>>
  /** Last night's sleep, if it ended today. */
  sleep: {
    start: string
    end: string
    minutes: number
    deepMinutes: number
    remMinutes: number
    coreMinutes: number
    awakeMinutes: number
    /** Average while asleep. */
    heartRate: number | null
    metrics: Partial<Record<NightMetric, number>>
  } | null
}

type DataPoint = {
  timestamp: string
  start_date: string
  end_date: string
  value: number
}
type ExportMetric = { id: string; data_points: Array<DataPoint> }
type SleepSummary = {
  session_start: string
  session_end: string
  total_sleep_seconds: number
  deep_seconds: number
  rem_seconds: number
  core_seconds: number
  awake_seconds: number
  heart_rate_samples?: Array<{ value: number }>
}
type HealthExport = {
  export_date: string
  test?: boolean
  metrics: Array<ExportMetric>
  sleep_summaries?: Array<SleepSummary>
}

// en-CA writes dates as YYYY-MM-DD
const londonDays = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/London",
})

/** The day an instant falls on in London, like "2026-11-15". */
export function londonDay(date: Date | string) {
  return londonDays.format(new Date(date))
}

const minutes = (seconds: number) => Math.round(seconds / 60)

/** The metrics with a matching data point, converted. */
function pick<Key extends string>(
  definitions: Record<Key, Metric>,
  metrics: Array<ExportMetric>,
  matches: (point: DataPoint) => boolean
) {
  const values: Partial<Record<Key, number>> = {}
  for (const [key, { id, convert }] of Object.entries<Metric>(definitions)) {
    const point = metrics
      .find((metric) => metric.id === id)
      ?.data_points.findLast(matches)
    if (point) values[key as Key] = convert ? convert(point.value) : point.value
  }
  return values
}

/**
 * The export's numbers for the day it was sent. Each export covers the past
 * week, one data point per day; null for the app's test ping or anything else
 * that isn't an export.
 */
export function parseHealthExport(body: unknown): HealthToday | null {
  const data = body as Partial<HealthExport> | null
  if (!data?.export_date || data.test || !Array.isArray(data.metrics)) {
    return null
  }
  const date = londonDay(data.export_date)
  const night = data.sleep_summaries?.findLast(
    (summary) => londonDay(summary.session_end) === date
  )

  return {
    date,
    updatedAt: data.export_date,
    metrics: pick(
      dailyMetrics,
      data.metrics,
      (point) => londonDay(point.timestamp) === date
    ),
    sleep: night ? parseNight(night, data.metrics) : null,
  }
}

function parseNight(night: SleepSummary, metrics: Array<ExportMetric>) {
  const heartRates = night.heart_rate_samples?.map(({ value }) => value) ?? []
  return {
    start: night.session_start,
    end: night.session_end,
    minutes: minutes(night.total_sleep_seconds),
    deepMinutes: minutes(night.deep_seconds),
    remMinutes: minutes(night.rem_seconds),
    coreMinutes: minutes(night.core_seconds),
    awakeMinutes: minutes(night.awake_seconds),
    heartRate: heartRates.length
      ? heartRates.reduce((sum, value) => sum + value, 0) / heartRates.length
      : null,
    // Readings that overlap the night, which can start before midnight
    metrics: pick(
      nightMetrics,
      metrics,
      (point) =>
        point.start_date <= night.session_end &&
        point.end_date >= night.session_start
    ),
  }
}

/** Today's health numbers, or null before the phone has sent any today. */
export const getHealthStats = createServerFn({ method: "GET" }).handler(
  async (): Promise<HealthToday | null> => {
    // Exports arrive hourly, so visitors can share one answer for a while
    setResponseHeader(
      "Cache-Control",
      "public, s-maxage=300, stale-while-revalidate=300"
    )
    try {
      // Imported here so the Blob and file system code stays on the server
      const { getToday, tagHealthResponse } = await import("@/lib/health-store")
      // Pages showing these numbers are cleared from the CDN on each export
      await tagHealthResponse()
      const today = await getToday()
      return today?.date === londonDay(new Date()) ? today : null
    } catch (error) {
      console.error("Health: couldn't read today's numbers", error)
      return null
    }
  }
)
