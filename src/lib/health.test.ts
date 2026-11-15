import { describe, expect, it } from "vitest"
import { londonDay, parseHealthExport } from "@/lib/health"

// Shaped like a Health Data Export delivery (daily totals for the past week),
// trimmed to two days and with made-up numbers
const point = (day: string, value: number) => ({
  timestamp: `${day}T00:00:00Z`,
  start_date: `${day}T00:00:00Z`,
  end_date: `${day}T00:00:00Z`,
  unit: "count",
  value,
  provenance: "reported",
})

const metric = (id: string, values: Record<string, number>) => ({
  id,
  aggregation_level: "daily",
  data_points: Object.entries(values).map(([day, value]) => point(day, value)),
})

const delivery = {
  export_date: "2026-11-15T12:08:37Z",
  date_range: {
    days: 7,
    start: "2026-11-09T00:00:00Z",
    end: "2026-11-15T23:59:59Z",
  },
  metrics: [
    metric("HKQuantityTypeIdentifierStepCount", {
      "2026-11-14": 8432,
      "2026-11-15": 1005,
    }),
    metric("HKQuantityTypeIdentifierDistanceWalkingRunning", {
      "2026-11-14": 6120.4,
      "2026-11-15": 732.3,
    }),
    metric("HKQuantityTypeIdentifierActiveEnergyBurned", {
      "2026-11-15": 129.198,
    }),
    metric("HKQuantityTypeIdentifierAppleExerciseTime", { "2026-11-15": 3 }),
    metric("HKQuantityTypeIdentifierRestingHeartRate", { "2026-11-15": 61 }),
    metric("HKQuantityTypeIdentifierHeartRateVariabilitySDNN", {
      "2026-11-15": 42.6,
    }),
    metric("HKQuantityTypeIdentifierOxygenSaturation", { "2026-11-15": 0.975 }),
    metric("HKQuantityTypeIdentifierWalkingSpeed", { "2026-11-15": 1.25 }),
    // Overnight readings: stamped with when they started, often before midnight
    {
      id: "HKQuantityTypeIdentifierAppleSleepingWristTemperature",
      data_points: [
        {
          timestamp: "2026-11-14T00:00:00Z",
          start_date: "2026-11-14T23:45:00Z",
          end_date: "2026-11-15T07:00:00Z",
          value: 35.6,
        },
      ],
    },
    {
      id: "HKQuantityTypeIdentifierRespiratoryRate",
      data_points: [
        {
          timestamp: "2026-11-13T00:00:00Z",
          start_date: "2026-11-13T23:20:00Z",
          end_date: "2026-11-14T06:50:00Z",
          value: 13.9,
        },
      ],
    },
  ],
  category_metrics: [],
  sleep_summaries: [
    {
      session_start: "2026-11-13T23:10:00Z",
      session_end: "2026-11-14T07:05:00Z",
      total_sleep_seconds: 26_400,
      deep_seconds: 2400,
      rem_seconds: 6000,
      core_seconds: 18_000,
      awake_seconds: 600,
    },
    {
      session_start: "2026-11-14T23:30:00Z",
      session_end: "2026-11-15T07:15:00Z",
      total_sleep_seconds: 25_230,
      deep_seconds: 1950,
      rem_seconds: 5970,
      core_seconds: 17_310,
      awake_seconds: 1200,
      heart_rate_samples: [{ value: 56 }, { value: 60 }],
    },
  ],
  workouts: [],
  metadata: { aggregation_level: "daily", export_format: "json" },
}

describe("parseHealthExport", () => {
  it("picks the day the export was sent", () => {
    expect(parseHealthExport(delivery)).toEqual({
      date: "2026-11-15",
      updatedAt: "2026-11-15T12:08:37Z",
      metrics: {
        steps: 1005,
        distanceKm: 0.7323,
        activeEnergyKcal: 129.198,
        exerciseMinutes: 3,
        restingHeartRate: 61,
        heartRateVariability: 42.6,
        bloodOxygenPercent: 97.5,
        walkingSpeedKmh: 4.5,
      },
      sleep: {
        start: "2026-11-14T23:30:00Z",
        end: "2026-11-15T07:15:00Z",
        minutes: 421,
        deepMinutes: 33,
        remMinutes: 100,
        coreMinutes: 289,
        awakeMinutes: 20,
        heartRate: 58,
        // Only the readings from that night, not the one before
        metrics: { wristTemperature: 35.6 },
      },
    })
  })

  it("leaves out metrics and sleep with nothing for that day", () => {
    const today = parseHealthExport({
      ...delivery,
      export_date: "2026-11-14T21:00:00Z",
    })
    expect(today?.metrics).toEqual({ steps: 8432, distanceKm: 6.1204 })
    expect(today?.sleep).toMatchObject({
      minutes: 440,
      heartRate: null,
      metrics: { respiratoryRate: 13.9 },
    })
  })

  it("ignores the app's test ping and anything that isn't an export", () => {
    const ping = {
      test: true,
      export_date: "2026-11-15T12:04:53Z",
      metrics: [],
      category_metrics: [],
      workouts: [],
    }
    expect(parseHealthExport(ping)).toBeNull()
    expect(parseHealthExport(null)).toBeNull()
    expect(parseHealthExport({ hello: 1 })).toBeNull()
  })
})

describe("londonDay", () => {
  // A summer export just after midnight is still the previous day in UTC
  it("uses London's date, not UTC's", () => {
    expect(londonDay("2026-07-01T23:30:00Z")).toBe("2026-07-02")
    expect(londonDay("2026-11-15T23:30:00Z")).toBe("2026-11-15")
  })
})
