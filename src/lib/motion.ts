const STORAGE_KEY = "motion"
const QUERY = "(prefers-reduced-motion: reduce)"

// Runs before first paint, like the theme script. <html> always says which
// motion the page uses, "reduce" or "full", so CSS needs no media query:
// a saved choice wins, otherwise the OS setting. Without JavaScript there's no
// attribute, and the page stays still
export const motionScript = `(() => {
  let reduce = matchMedia("${QUERY}").matches
  try {
    const stored = sessionStorage.getItem("${STORAGE_KEY}")
    if (stored === "reduce" || stored === "full") reduce = stored === "reduce"
  } catch {}
  document.documentElement.dataset.motion = reduce ? "reduce" : "full"
})()`

const systemReduces = () => matchMedia(QUERY).matches

/** Whether the page keeps still, from the visitor's choice or the OS. */
export function getReducedMotion() {
  return document.documentElement.dataset.motion !== "full"
}

/**
 * Reduces motion or brings it back. Matching the OS forgets the choice, so
 * the page follows the OS again from then on.
 */
export function setReducedMotion(reduce: boolean) {
  document.documentElement.dataset.motion = reduce ? "reduce" : "full"
  try {
    if (reduce === systemReduces()) sessionStorage.removeItem(STORAGE_KEY)
    else sessionStorage.setItem(STORAGE_KEY, reduce ? "reduce" : "full")
  } catch {
    // Storage is unavailable; the choice lasts until the page reloads
  }
  window.dispatchEvent(new Event("motionchange"))
}

function hasChoice() {
  try {
    return sessionStorage.getItem(STORAGE_KEY) !== null
  } catch {
    return false
  }
}

/** Calls back when motion is reduced or brought back, here or by the OS. */
export function subscribeToMotion(callback: () => void) {
  const query = matchMedia(QUERY)
  // Without a choice of their own, the page follows the OS as it changes
  const onSystemChange = () => {
    if (hasChoice()) return
    document.documentElement.dataset.motion = query.matches ? "reduce" : "full"
    callback()
  }
  query.addEventListener("change", onSystemChange)
  window.addEventListener("motionchange", callback)
  return () => {
    query.removeEventListener("change", onSystemChange)
    window.removeEventListener("motionchange", callback)
  }
}

/**
 * Stands in for `matchMedia("(prefers-reduced-motion: reduce)")` where code
 * reads `matches` and listens for "change", so it follows the site's setting.
 */
export function reducedMotionQuery() {
  const unsubscribes = new Map<() => void, () => void>()
  return {
    get matches() {
      return getReducedMotion()
    },
    addEventListener(_type: "change", listener: () => void) {
      unsubscribes.set(listener, subscribeToMotion(listener))
    },
    removeEventListener(_type: "change", listener: () => void) {
      unsubscribes.get(listener)?.()
      unsubscribes.delete(listener)
    },
  }
}
