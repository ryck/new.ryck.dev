import type { Format } from "@number-flow/react"
import {
  Suspense,
  lazy,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react"
import { useInView } from "@/hooks/use-in-view"

// Loaded with the first number to scroll into view, not with the page
const NumberFlow = lazy(() => import("@number-flow/react"))

const reducedMotion = "(prefers-reduced-motion: reduce)"

function subscribeToMotion(onChange: () => void) {
  const query = window.matchMedia(reducedMotion)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

// Quicker than NumberFlow's defaults (900ms roll, 450ms fade), easing out hard
const roll = { duration: 500, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
const fade = { duration: 200, easing: "ease-out" }

type Props = {
  value: number
  format?: Format
  prefix?: string
  /** Count up from zero on first view; off, it only rolls when it changes */
  countUp?: boolean
}

/**
 * A number that counts up from zero the first time it scrolls into view
 * (unless `countUp` is off), then rolls to any new value. Until then it's
 * plain text, as NumberFlow builds a column of digits for every place, and
 * doing that for a page of numbers at once blocks the browser.
 * The server renders the real value, so it reads right without JavaScript;
 * with reduced motion it stays plain text.
 */
export function AnimatedNumber({
  value,
  format,
  prefix,
  countUp = true,
}: Props) {
  const [ref, inView] = useInView<HTMLSpanElement>()
  const still = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(reducedMotion).matches,
    // Also while hydrating, so the browser's first render matches the server's
    () => true
  )
  const text = `${prefix ?? ""}${new Intl.NumberFormat("en-GB", format).format(value)}`

  return (
    <span ref={ref}>
      {still || !inView ? (
        text
      ) : (
        <Suspense fallback={text}>
          <CountUp
            value={value}
            format={format}
            prefix={prefix}
            countUp={countUp}
          />
        </Suspense>
      )}
    </span>
  )
}

/** Mounts at zero (or at the value), then rolls to it and to later ones. */
function CountUp({ value, format, prefix, countUp }: Props) {
  const [shown, setShown] = useState(countUp ? 0 : value)
  useEffect(() => {
    // A frame later, so NumberFlow animates from zero instead of starting there
    const frame = requestAnimationFrame(() => setShown(value))
    return () => cancelAnimationFrame(frame)
  }, [value])

  return (
    <NumberFlow
      value={shown}
      format={format}
      prefix={prefix}
      locales="en-GB"
      transformTiming={roll}
      spinTiming={roll}
      opacityTiming={fade}
    />
  )
}
