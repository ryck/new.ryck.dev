import { useRouterState } from "@tanstack/react-router"
import { useEffect, useRef } from "react"
import LoadingBar from "react-top-loading-bar"
import type { LoadingBarRef } from "react-top-loading-bar"

// Links preload on hover, so most page changes finish before this and never
// show the bar; it's for the slow ones, such as /stats fetching its numbers
const SHOW_AFTER_MS = 150

/** A thin bar along the top of the window while the next page loads. */
export function NavigationProgress() {
  const isLoading = useRouterState({ select: (state) => state.isLoading })
  const bar = useRef<LoadingBarRef>(null)
  const shown = useRef(false)

  useEffect(() => {
    if (!isLoading) {
      // complete() fills the bar even if it never started, so only when shown
      if (shown.current) bar.current?.complete()
      shown.current = false
      return
    }
    const timer = setTimeout(() => {
      shown.current = true
      bar.current?.continuousStart()
    }, SHOW_AFTER_MS)
    return () => clearTimeout(timer)
  }, [isLoading])

  return (
    <LoadingBar
      ref={bar}
      color="var(--primary)"
      height={2}
      shadow={false}
      waitingTime={200}
    />
  )
}
