import { useEffect } from "react"
import { MoonIcon, SunIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { followSystemTheme, toggleTheme } from "@/lib/theme"

export function ThemeToggle() {
  useEffect(() => followSystemTheme(), [])

  // Both icons render so the server HTML is right for either theme; they swap with a turn
  return (
    <Button
      variant="outline"
      size="icon-lg"
      aria-label="Toggle theme"
      onClick={toggleTheme}
      className="grid *:col-start-1 *:row-start-1"
    >
      <SunIcon className="scale-0 -rotate-90 motion-safe:transition-transform motion-safe:duration-300 dark:scale-100 dark:rotate-0" />
      <MoonIcon className="scale-100 rotate-0 motion-safe:transition-transform motion-safe:duration-300 dark:scale-0 dark:rotate-90" />
    </Button>
  )
}
