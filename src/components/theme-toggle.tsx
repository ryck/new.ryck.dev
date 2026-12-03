import { useEffect, useSyncExternalStore } from "react"
import type { KeyboardEvent } from "react"
import { MoonIcon, SunIcon, SunMoonIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import { Kbd } from "@/components/ui/kbd"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useReducedMotion } from "@/hooks/use-reduced-motion"
import { setReducedMotion } from "@/lib/motion"
import {
  followSystemTheme,
  getThemeChoice,
  setTheme,
  subscribeToThemeChoice,
  toggleTheme,
} from "@/lib/theme"
import type { ThemeChoice } from "@/lib/theme"

const choices = [
  { value: "light", label: "Light", icon: SunIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
  { value: "system", label: "System", icon: SunMoonIcon },
] as const

// The menu opens where it's right-clicked, so ↓ right-clicks just below
// the button's start, and the menu drops down from there
function openMenu(event: KeyboardEvent<HTMLButtonElement>) {
  if (event.key !== "ArrowDown") return
  event.preventDefault()
  const { left, bottom } = event.currentTarget.getBoundingClientRect()
  event.currentTarget.dispatchEvent(
    new MouseEvent("contextmenu", {
      bubbles: true,
      cancelable: true,
      button: 2,
      clientX: left,
      clientY: bottom + 4,
    })
  )
}

/**
 * Switches between light and dark, starting from whatever's showing. A right
 * click, or ↓ from the keyboard, opens the rest: following the OS again, and
 * reducing motion.
 */
export function ThemeToggle() {
  useEffect(() => followSystemTheme(), [])

  const choice = useSyncExternalStore(
    subscribeToThemeChoice,
    getThemeChoice,
    () => "system" as const
  )
  const reducedMotion = useReducedMotion()

  // All three icons render so the server HTML is right for any choice; the
  // attribute the theme script puts on <html> shows the right one
  return (
    <ContextMenu>
      <Tooltip>
        <ContextMenuTrigger
          render={
            <TooltipTrigger
              render={
                <Button
                  variant="outline"
                  size="icon-lg"
                  aria-label={`Toggle light and dark. Theme: ${choice}. Press down arrow for more options`}
                  onClick={toggleTheme}
                  onKeyDown={openMenu}
                  className="grid *:col-start-1 *:row-start-1"
                />
              }
            />
          }
        >
          <SunIcon className="hidden in-data-[theme-choice=light]:block" />
          <MoonIcon className="hidden in-data-[theme-choice=dark]:block" />
          <SunMoonIcon className="hidden in-data-[theme-choice=system]:block" />
        </ContextMenuTrigger>
        <TooltipContent>
          Toggle theme · right-click or <Kbd>↓</Kbd> for more
        </TooltipContent>
      </Tooltip>
      <ContextMenuContent className="w-40">
        <ContextMenuGroup>
          <ContextMenuLabel>Theme</ContextMenuLabel>
          <ContextMenuRadioGroup
            value={choice}
            onValueChange={(value: ThemeChoice) => setTheme(value)}
          >
            {choices.map(({ value, label, icon: Icon }) => (
              <ContextMenuRadioItem key={value} value={value}>
                <Icon aria-hidden="true" />
                {label}
              </ContextMenuRadioItem>
            ))}
          </ContextMenuRadioGroup>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuCheckboxItem
          checked={reducedMotion}
          onCheckedChange={setReducedMotion}
        >
          Reduce motion
        </ContextMenuCheckboxItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}
