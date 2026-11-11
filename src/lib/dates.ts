// Fixed locale and time zone so server and client render the same date
const formats = {
  day: new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }),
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

/** Formats an ISO date: "25 Jun", "Jun 2025" or "25 Jun 2025". */
export function formatDate(date: string, format: keyof typeof formats) {
  return formats[format].format(new Date(date))
}
