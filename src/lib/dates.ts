// Fixed locale and time zone so server and client render the same date
const formats = {
  month: new Intl.DateTimeFormat("en-GB", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }),
  full: new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }),
}

/** Formats an ISO date: "Jun 2025" or "25 Jun 2025". */
export function formatDate(date: string, format: keyof typeof formats) {
  return formats[format].format(new Date(date))
}

const londonOffset = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  timeZoneName: "longOffset",
})

/**
 * A date like "2021-02-16" as midnight in London with its offset, such as
 * "2021-02-16T00:00:00+00:00" (or +01:00 in summer), for schema.org dates.
 */
export function toLondonDateTime(date: string) {
  // Clocks change at 1am UTC, so midnight UTC has the offset London had at its midnight
  const zone = londonOffset
    .formatToParts(new Date(`${date}T00:00:00Z`))
    .find((part) => part.type === "timeZoneName")?.value
  const offset = zone?.replace("GMT", "") || "+00:00"
  return `${date}T00:00:00${offset}`
}

const londonDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/London",
})

/** Today's date in London, like "2026-11-18". */
export function londonToday(now = new Date()) {
  return londonDate.format(now)
}
