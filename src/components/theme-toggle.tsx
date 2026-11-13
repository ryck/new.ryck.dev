import { useEffect, useSyncExternalStore } from "react"
import { MoonIcon, SunIcon, SunMoonIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  cycleTheme,
  followSystemTheme,
  getThemeChoice,
  subscribeToThemeChoice,
} from "@/lib/theme"

const labels = {
  light: "Theme: light. Switch to dark",
  dark: "Theme: dark. Switch to system",
  system: "Theme: system. Switch to light",
} as const

export function ThemeToggle() {
  useEffect(() => followSystemTheme(), [])

  const choice = useSyncExternalStore(
    subscribeToThemeChoice,
    getThemeChoice,
    () => "system" as const
  )

  // All three icons render so the server HTML is right for any choice; the
  // attribute the theme script puts on <html> shows the right one
  return (
    <Button
      variant="outline"
      size="icon-lg"
      aria-label={labels[choice]}
      onClick={cycleTheme}
      className="grid *:col-start-1 *:row-start-1"
    >
      <SunIcon className="hidden in-data-[theme-choice=light]:block" />
      <MoonIcon className="hidden in-data-[theme-choice=dark]:block" />
      <SunMoonIcon className="hidden in-data-[theme-choice=system]:block" />
    </Button>
  )
}
