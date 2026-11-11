const STORAGE_KEY = "theme"

// Runs before first paint so the page never flashes the wrong theme
export const themeScript = `(() => {
  try {
    const stored = localStorage.getItem("${STORAGE_KEY}")
    const dark = stored ? stored === "dark" : matchMedia("(prefers-color-scheme: dark)").matches
    document.documentElement.classList.toggle("dark", dark)
  } catch {}
})()`

export function toggleTheme() {
  const dark = !document.documentElement.classList.contains("dark")
  document.documentElement.classList.toggle("dark", dark)
  try {
    localStorage.setItem(STORAGE_KEY, dark ? "dark" : "light")
  } catch {
    // Storage is unavailable; the choice lasts until the page reloads
  }
}

function onSystemThemeChange(event: MediaQueryListEvent) {
  try {
    if (localStorage.getItem(STORAGE_KEY)) return
  } catch {
    // Storage is unavailable; keep following the OS
  }
  document.documentElement.classList.toggle("dark", event.matches)
}

/** Follows the OS theme until the user picks one. Returns a cleanup function. */
export function followSystemTheme() {
  const query = matchMedia("(prefers-color-scheme: dark)")
  query.addEventListener("change", onSystemThemeChange)
  return () => query.removeEventListener("change", onSystemThemeChange)
}
