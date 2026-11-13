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

  return null
}
