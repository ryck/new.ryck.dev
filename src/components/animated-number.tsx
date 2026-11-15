import NumberFlow from "@number-flow/react"
import type { Format } from "@number-flow/react"
import { useSyncExternalStore } from "react"
import { useInView } from "@/hooks/use-in-view"

const reducedMotion = "(prefers-reduced-motion: reduce)"

function subscribeToMotion(onChange: () => void) {
  const query = window.matchMedia(reducedMotion)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

const noop = () => () => {}

// Quicker than NumberFlow's defaults (900ms roll, 450ms fade), easing out hard
const roll = { duration: 500, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
const fade = { duration: 200, easing: "ease-out" }

/**
 * A number that counts up from zero the first time it scrolls into view. The
 * server renders the real value, so it reads right without JavaScript; with
 * reduced motion it never drops to zero.
 */
export function AnimatedNumber({
  value,
  format,
  prefix,
}: {
  value: number
  format?: Format
  prefix?: string
}) {
  const [ref, inView] = useInView<HTMLSpanElement>()
  // False on the server and while hydrating, true after
  const hydrated = useSyncExternalStore(
    noop,
    () => true,
    () => false
  )
  const still = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(reducedMotion).matches,
    () => true
  )
  const shown = !hydrated || still || inView ? value : 0

  return (
    <span ref={ref}>
      <NumberFlow
        value={shown}
        format={format}
        prefix={prefix}
        locales="en-GB"
        transformTiming={roll}
        spinTiming={roll}
        opacityTiming={fade}
      />
    </span>
  )
}
