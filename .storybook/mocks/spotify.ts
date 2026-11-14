import { fn } from "storybook/test"
import type { NowPlaying, SpotifyStats } from "../../src/lib/spotify"
import { nowPlaying, spotifyStats } from "../fixtures"

// Stands in for src/lib/spotify.ts, whose server functions call Spotify.
// Stories can change what these return, as NowPlaying's stories do

export const SPOTIFY_RANGES = [
  "short_term",
  "medium_term",
  "long_term",
] as const

export const getNowPlaying = fn(
  async (): Promise<NowPlaying | null> => nowPlaying
).mockName("getNowPlaying")

export const getSpotifyStats = fn(
  async (): Promise<SpotifyStats | null> => spotifyStats
).mockName("getSpotifyStats")
