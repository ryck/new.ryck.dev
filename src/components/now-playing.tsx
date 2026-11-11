import { useEffect, useRef, useState } from "react"
import { ArrowUpRightIcon } from "lucide-react"
import { TerminalSection } from "@/components/terminal"
import { BarVisualizer } from "@/components/ui/bar-visualizer"
import type { BarVisualizerActions } from "@/components/ui/bar-visualizer"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { useReducedMotion } from "@/hooks/use-reduced-motion"
import { getNowPlaying } from "@/lib/spotify"
import type { NowPlaying as Track } from "@/lib/spotify"

const POLL_INTERVAL = 30_000
const BAR_COUNT = 4
const NOISE_INTERVAL = 140
// Shown with reduced motion: still reads as an equalizer, but doesn't move
const RESTING_LEVELS = [0.55, 1, 0.75, 0.45]

/** Shows what Rick is listening to on Spotify; renders nothing when nothing is playing. */
export function NowPlaying() {
  const [track, setTrack] = useState<Track | null>(null)

  // Fetched after load so the Spotify API never slows down the page
  useEffect(() => {
    let cancelled = false
    const update = () =>
      getNowPlaying()
        .then((next) => !cancelled && setTrack(next))
        .catch(() => !cancelled && setTrack(null))

    update()
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") update()
    }, POLL_INTERVAL)
    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [])

  if (!track) return null

  return (
    <TerminalSection
      label="Now playing"
      command="spotify --now-playing"
      className="py-8"
    >
      <Item
        data-reveal
        variant="outline"
        className="rounded-xl px-4 py-3"
        render={
          <a href={track.url} target="_blank" rel="noopener noreferrer" />
        }
      >
        <ItemMedia variant="image" className="size-11 rounded-md">
          {track.albumArt && (
            <img src={track.albumArt} alt={`${track.album} cover`} />
          )}
        </ItemMedia>
        <ItemContent className="min-w-0">
          <ItemTitle className="text-sm">
            <span className="truncate">{track.title}</span>
            <ArrowUpRightIcon className="size-3.5 shrink-0 text-muted-foreground group-hover/item:text-primary motion-safe:transition-transform motion-safe:group-hover/item:translate-x-0.5 motion-safe:group-hover/item:-translate-y-0.5" />
          </ItemTitle>
          <ItemDescription className="truncate text-sm">
            {track.artists}
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <NoiseBars />
        </ItemActions>
      </Item>
    </TerminalSection>
  )
}

/**
 * Spotify doesn't share the audio, so the bars follow random noise instead.
 * The visualizer's release smoothing makes them jump up and fall back like a
 * real equalizer, and it stops painting while off screen.
 */
function NoiseBars() {
  const actionsRef = useRef<BarVisualizerActions>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (reducedMotion) return
    const interval = setInterval(() => {
      actionsRef.current?.paint(
        Array.from({ length: BAR_COUNT }, () => 0.25 + Math.random() * 0.75)
      )
    }, NOISE_INTERVAL)
    return () => clearInterval(interval)
  }, [reducedMotion])

  return (
    <BarVisualizer
      aria-hidden="true"
      actionsRef={actionsRef}
      levels={reducedMotion ? RESTING_LEVELS : undefined}
      barCount={BAR_COUNT}
      align="end"
      minLevel={0.2}
      className="h-3.5 w-4.5 text-primary [--bar-gap:2px] [--bar-radius:1px] [--bar-width:3px]"
    />
  )
}
