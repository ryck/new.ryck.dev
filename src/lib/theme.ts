const STORAGE_KEY = "theme"

export type ThemeChoice = "light" | "dark" | "system"

/** The button steps through these in order. */
const sequence: Array<ThemeChoice> = ["light", "dark", "system"]

// Runs before first paint so the page never flashes the wrong theme. Without a
// saved choice it follows the OS, and is dark unless the OS asks for light.
// The choice is kept on <html> so the button shows it before React loads.
export const themeScript = `(() => {
  let choice = "system"
  try {
    const stored = sessionStorage.getItem("${STORAGE_KEY}")
    if (stored === "light" || stored === "dark") choice = stored
  } catch {}
  const dark = choice === "system" ? !matchMedia("(prefers-color-scheme: light)").matches : choice === "dark"
  document.documentElement.classList.toggle("dark", dark)
  document.documentElement.dataset.themeChoice = choice
})()`

/** Dark unless the OS asks for light, so no preference means dark. */
const systemIsDark = () => !matchMedia("(prefers-color-scheme: light)").matches

/** What the visitor picked; "system" until they pick something else. */
export function getThemeChoice(): ThemeChoice {
  const choice = document.documentElement.dataset.themeChoice
  return choice === "light" || choice === "dark" ? choice : "system"
}

export function setTheme(choice: ThemeChoice) {
  const root = document.documentElement
  root.classList.toggle(
    "dark",
    choice === "system" ? systemIsDark() : choice === "dark"
  )
  root.dataset.themeChoice = choice
  try {
    if (choice === "system") sessionStorage.removeItem(STORAGE_KEY)
    else sessionStorage.setItem(STORAGE_KEY, choice)
  } catch {
    // Storage is unavailable; the choice lasts until the page reloads
  }
  window.dispatchEvent(new Event("themechange"))
}

/** Light, then dark, then back to following the OS. */
export function cycleTheme() {
  const next = sequence[(sequence.indexOf(getThemeChoice()) + 1) % 3]
  setTheme(next)
}

/** Calls back when the theme choice changes, e.g. from ⌘K. */
export function subscribeToThemeChoice(callback: () => void) {
  window.addEventListener("themechange", callback)
  return () => window.removeEventListener("themechange", callback)
}

function onSystemThemeChange() {
  if (getThemeChoice() === "system") {
    document.documentElement.classList.toggle("dark", systemIsDark())
  }
}

/** Follows OS theme changes while the choice is "system". Returns a cleanup function. */
export function followSystemTheme() {
  const query = matchMedia("(prefers-color-scheme: light)")
  query.addEventListener("change", onSystemThemeChange)
  return () => query.removeEventListener("change", onSystemThemeChange)
}
