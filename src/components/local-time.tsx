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

// Two digits that roll as they change, without counting up from zero first
const digit = { format: { minimumIntegerDigits: 2 }, countUp: false }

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

/** The time as text, such as "16:09 (GMT)". */
function timeLabel(date: Date) {
  const { hour, minute, zone } = timeParts(date)
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")} (${zone})`
}

/**
 * Writes the time into the element before it, as the HTML is read. The page is
 * prerendered, so the server's time would be the build's; this shows the right
 * time on first paint instead of waiting for React to load. Same format as
 * `timeLabel`, which can't be passed in, as the script is a string.
 */
const fillInScript = `(function(){var e=document.currentScript.previousElementSibling,p=new Intl.DateTimeFormat("en-GB",${JSON.stringify(
  {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: site.timeZone,
    timeZoneName: "short",
  }
)}).formatToParts(new Date()),g=function(t){var f=p.find(function(x){return x.type===t});return f?f.value:""};e.textContent=g("hour")+":"+g("minute")+" ("+g("timeZoneName")+")"})()`

/**
 * Rick's local time, kept up to the minute. It shows the real time straight
 * away, as counting up from 00:00 reads as a wrong time, and the digits roll
 * as the minutes change.
 *
 * The page is prerendered, so until React loads, an inline script fills in the
 * time; React keeps that text while hydrating (the mismatch is expected), then
 * swaps in the live, rolling version showing the same text.
 */
export function LocalTime({ className }: { className?: string }) {
  const minute = useSyncExternalStore(subscribe, getMinute, () => null)
  const classes = cn("tabular-nums", className)

  if (minute === null) {
    return (
      <>
        <time
          title="My local time"
          className={classes}
          suppressHydrationWarning
        >
          {""}
        </time>
        <script dangerouslySetInnerHTML={{ __html: fillInScript }} />
      </>
    )
  }

  const now = new Date(minute * MINUTE)
  const { hour, minute: minutes, zone } = timeParts(now)

  return (
    <time
      dateTime={now.toISOString()}
      title="My local time"
      className={classes}
    >
      {/* Screen readers get the time once, not each rolling digit */}
      <span className="sr-only">{timeLabel(now)}</span>
      <span aria-hidden="true">
        <AnimatedNumber value={hour} {...digit} />:
        <AnimatedNumber value={minutes} {...digit} /> ({zone})
      </span>
    </time>
  )
}
