import { useNavigate } from "@tanstack/react-router"
import {
  HotkeysProvider,
  useAppHotkeys,
  useHotkey,
  useHotkeys,
} from "@tanstack/react-hotkeys"
import type { HotkeyPlatform } from "@tanstack/react-hotkeys"
import type { ReactNode } from "react"
import { appHotkeys } from "@/lib/app-hotkeys"
import { pages } from "@/lib/pages"
import { celebrate } from "@/lib/confetti"
import { cycleTheme } from "@/lib/theme"

export function KeyboardShortcutsProvider({
  platform,
  children,
}: {
  platform: HotkeyPlatform
  children: ReactNode
}) {
  return (
    <HotkeysProvider appHotkeys={appHotkeys} defaultOptions={{ platform }}>
      <GlobalHotkeys />
      {children}
    </HotkeysProvider>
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
  useHotkey(hotkeys["theme.cycle"], cycleTheme)
  // Left out of the app hotkeys so the shortcuts dialog doesn't give it away;
  // the arrow keys still scroll the page while it's typed
  useHotkey(konamiCode, celebrate, { timeout: 2000, preventDefault: false })

  return null
}
