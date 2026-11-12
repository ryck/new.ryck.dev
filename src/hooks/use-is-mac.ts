"use client"

import { useSyncExternalStore } from "react"

// The platform never changes while the page is open, so there's nothing to listen to
const subscribe = () => () => {
  // Nothing to unsubscribe.
}

const getSnapshot = () => /Mac|iPhone|iPad|iPod/.test(navigator.userAgent)

// Assume a Mac until the browser says otherwise
const getServerSnapshot = () => true

/** True on Apple devices, where shortcuts use ⌘ instead of Ctrl. */
export const useIsMac = (): boolean =>
  useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
