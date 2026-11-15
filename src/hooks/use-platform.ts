import { detectPlatform } from "@tanstack/react-hotkeys"
import type { HotkeyPlatform } from "@tanstack/react-hotkeys"
import { useSyncExternalStore } from "react"

// The platform never changes while the page is open
const subscribe = () => () => {}

const getSnapshot = () => detectPlatform(navigator.userAgent)

// Pages are cached and prerendered for everyone, so the server can't know the
// visitor's platform; it renders Mac labels, which the browser then corrects
const getServerSnapshot = (): HotkeyPlatform => "mac"

/** The visitor's platform, for showing ⌘ or Ctrl in shortcut labels. */
export const useDetectedPlatform = (): HotkeyPlatform =>
  useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
