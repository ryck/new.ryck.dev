import { useNavigate } from "@tanstack/react-router"
import {
  HotkeysProvider,
  useAppHotkeys,
  useHotkey,
  useHotkeys,
} from "@tanstack/react-hotkeys"
import type { HotkeyPlatform } from "@tanstack/react-hotkeys"
import { createContext, useContext } from "react"
import type { ReactNode } from "react"
import { useDetectedPlatform } from "@/hooks/use-platform"
import { appHotkeys } from "@/lib/app-hotkeys"
import { pages } from "@/lib/pages"
import { celebrate } from "@/lib/confetti"
import { toggleTheme } from "@/lib/theme"

const PlatformContext = createContext<HotkeyPlatform>("mac")

/** The platform shortcut labels are shown for: ⌘ on Macs, Ctrl elsewhere. */
export const usePlatform = () => useContext(PlatformContext)

export function KeyboardShortcutsProvider({
  platform,
  children,
}: {
  /** Detected in the browser unless set, as Storybook does */
  platform?: HotkeyPlatform
  children: ReactNode
}) {
  const detected = useDetectedPlatform()
  const current = platform ?? detected

  return (
    <PlatformContext value={current}>
      <HotkeysProvider
        appHotkeys={appHotkeys}
        defaultOptions={{ platform: current }}
      >
        <GlobalHotkeys />
        {children}
      </HotkeysProvider>
    </PlatformContext>
  )
}

const konamiCode = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "B",
  "A",
] as const

export function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" })
}

function GlobalHotkeys() {
  const navigate = useNavigate()
  const hotkeys = useAppHotkeys()

  useHotkeys(
    pages.map(({ to, hotkey }) => ({
      hotkey: hotkeys[hotkey],
      callback: () => navigate({ to }),
    }))
  )
  useHotkey(hotkeys["nav.top"], scrollToTop)
  useHotkey(hotkeys["theme.cycle"], toggleTheme)
  // Left out of the app hotkeys so the shortcuts dialog doesn't give it away;
  // the arrow keys still scroll the page while it's typed
  useHotkey(konamiCode, celebrate, { timeout: 2000, preventDefault: false })

  return null
}
