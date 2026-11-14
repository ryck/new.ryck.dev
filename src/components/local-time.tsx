import { useSyncExternalStore } from "react"
import { cn } from "cn"
import { AnimatedNumber } from "@/components/animated-number"
import { site } from "@/content/site"

const formatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: site.timeZone,
  timeZoneName: "short",
})

/** Hour, minute and zone name, such as 16, 9 and "GMT" (BST in summer). */
function timeParts(date: Date) {
  const parts = formatter.formatToParts(date)
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? ""
  return {
    hour: Number(part("hour")),
    minute: Number(part("minute")),
    zone: part("timeZoneName"),
  }
}

const twoDigits = { minimumIntegerDigits: 2 }

const MINUTE = 60_000

/**
 * Calls back just after each minute starts. Each wait is worked out afresh
 * rather than repeating every 60s, which drifts, and lands a little past the
 * minute, as a timer that fires early would read the minute before. Browsers
 * slow timers in background tabs, so it also checks when the tab is shown.
 */
function subscribe(callback: () => void) {
  let timeout: ReturnType<typeof setTimeout>
  const schedule = () => {
    timeout = setTimeout(
      () => {
        callback()
        schedule()
      },
      MINUTE - (Date.now() % MINUTE) + 50
    )
  }
  const onVisible = () => {
    if (document.visibilityState !== "visible") return
    clearTimeout(timeout)
    callback()
    schedule()
  }

  schedule()
  document.addEventListener("visibilitychange", onVisible)
  return () => {
    clearTimeout(timeout)
    document.removeEventListener("visibilitychange", onVisible)
  }
}

// The current minute, so the snapshot only changes once a minute
const getMinute = () => Math.floor(Date.now() / MINUTE)

/**
 * Rick's local time, kept up to the minute. The digits count up when it first
 * scrolls into view and roll as the minutes change. Browser only: the server's
 * clock would be out of date by the time the page arrives, so it renders
 * nothing there and fills in after hydration.
 */
export function LocalTime({ className }: { className?: string }) {
  const minute = useSyncExternalStore(subscribe, getMinute, () => null)
  if (minute === null) return null

  const now = new Date(minute * MINUTE)
  const { hour, minute: minutes, zone } = timeParts(now)
  const label = `${String(hour).padStart(2, "0")}:${String(minutes).padStart(2, "0")} (${zone})`

  return (
    <time
      dateTime={now.toISOString()}
      title="My local time"
      className={cn("tabular-nums", className)}
    >
      {/* Screen readers get the time once, not each rolling digit */}
      <span className="sr-only">{label}</span>
      <span aria-hidden="true">
        <AnimatedNumber value={hour} format={twoDigits} />:
        <AnimatedNumber value={minutes} format={twoDigits} /> ({zone})
      </span>
    </time>
  )
}
