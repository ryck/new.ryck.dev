import { createServerFn } from "@tanstack/react-start"
import { setResponseHeader } from "@tanstack/react-start/server"

export type NowPlaying = {
  title: string
  artists: string
  album: string
  albumArt: string | null
  url: string
}

type CachedToken = { value: string; expiresAt: number }

// Reused while the server instance stays warm, so most requests skip the token refresh
let cachedToken: CachedToken | null = null

async function getAccessToken() {
  if (cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.value
  }

  const {
    SPOTIFY_CLIENT_ID: clientId,
    SPOTIFY_CLIENT_SECRET: clientSecret,
    SPOTIFY_REFRESH_TOKEN: refreshToken,
  } = process.env
  if (!clientId || !clientSecret || !refreshToken) {
    console.warn("Spotify: missing SPOTIFY_* environment variables")
    return null
  }

  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${clientId}:${clientSecret}`)}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  })
  if (!response.ok) {
    // Spotify's error body is just a code and description, e.g. invalid_grant
    console.error(
      `Spotify token refresh failed: ${response.status} ${await response.text()}`
    )
    return null
  }

  const data = (await response.json()) as {
    access_token: string
    expires_in: number
  }
  // Refresh a minute early so a token never expires mid-request
  cachedToken = {
    value: data.access_token,
    expiresAt: Date.now() + (data.expires_in - 60) * 1000,
  }
  return cachedToken.value
}

type CurrentlyPlaying = {
  is_playing: boolean
  item: {
    name: string
    artists?: Array<{ name: string }>
    album?: { name: string; images: Array<{ url: string; width: number }> }
    external_urls: { spotify: string }
  } | null
}

/** The track playing on Spotify right now, or null when nothing is playing. */
export const getNowPlaying = createServerFn({ method: "GET" }).handler(
  async (): Promise<NowPlaying | null> => {
    // Let Vercel's CDN share one answer between visitors for a few seconds
    setResponseHeader(
      "Cache-Control",
      "public, s-maxage=15, stale-while-revalidate=15"
    )

    try {
      const token = await getAccessToken()
      if (!token) return null

      const response = await fetch(
        "https://api.spotify.com/v1/me/player/currently-playing",
        { headers: { Authorization: `Bearer ${token}` } }
      )
      // 204 means nothing is playing
      if (response.status !== 200) return null

      const data = (await response.json()) as CurrentlyPlaying
      if (!data.is_playing || !data.item) return null

      const images = data.item.album?.images ?? []
      // Spotify lists covers largest first; take the smallest that's still sharp at 44px
      const albumArt =
        images.filter((image) => image.width >= 88).at(-1) ?? images[0]

      return {
        title: data.item.name,
        artists: (data.item.artists ?? []).map(({ name }) => name).join(", "),
        album: data.item.album?.name ?? "",
        albumArt: albumArt?.url ?? null,
        url: data.item.external_urls.spotify,
      }
    } catch {
      return null
    }
  }
)

export type SpotifyTopArtist = {
  name: string
  url: string
  image: string | null
}
export type SpotifyTopTrack = {
  title: string
  artists: string
  url: string
  albumArt: string | null
}

/** Spotify's listening periods: roughly 4 weeks, 6 months and about a year. */
export const SPOTIFY_RANGES = [
  "short_term",
  "medium_term",
  "long_term",
] as const
export type SpotifyRange = (typeof SPOTIFY_RANGES)[number]

export type SpotifyRecentTrack = SpotifyTopTrack & { playedAt: string }

export type SpotifyStats = {
  top: Record<
    SpotifyRange,
    { artists: Array<SpotifyTopArtist>; tracks: Array<SpotifyTopTrack> }
  >
  /** Null when the token lacks the user-read-recently-played scope. */
  recent: Array<SpotifyRecentTrack> | null
}

type SpotifyImage = { url: string; width: number }

// Spotify lists images largest first; take the smallest that's still sharp at 32px
const smallImage = (images: Array<SpotifyImage> = []) =>
  (images.filter((image) => image.width >= 64).at(-1) ?? images[0])?.url ?? null

async function spotify<T>(token: string, path: string): Promise<T> {
  const response = await fetch(`https://api.spotify.com/v1${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!response.ok) throw new Error(`Spotify ${path}: ${response.status}`)
  return response.json() as Promise<T>
}

const TOP_LIMIT = 5

async function getTop(token: string, range: SpotifyRange) {
  const query = `time_range=${range}&limit=${TOP_LIMIT}`
  const [artists, tracks] = await Promise.all([
    spotify<{
      items: Array<{
        name: string
        images: Array<SpotifyImage>
        external_urls: { spotify: string }
      }>
    }>(token, `/me/top/artists?${query}`),
    spotify<{
      items: Array<{
        name: string
        artists: Array<{ name: string }>
        album: { images: Array<SpotifyImage> }
        external_urls: { spotify: string }
      }>
    }>(token, `/me/top/tracks?${query}`),
  ])
  return {
    artists: artists.items.map((artist) => ({
      name: artist.name,
      url: artist.external_urls.spotify,
      image: smallImage(artist.images),
    })),
    tracks: tracks.items.map((track) => ({
      title: track.name,
      artists: track.artists.map(({ name }) => name).join(", "),
      url: track.external_urls.spotify,
      albumArt: smallImage(track.album.images),
    })),
  }
}

const RECENT_LIMIT = 5

async function getRecent(token: string) {
  const { items } = await spotify<{
    items: Array<{
      played_at: string
      track: {
        name: string
        artists: Array<{ name: string }>
        album: { images: Array<SpotifyImage> }
        external_urls: { spotify: string }
      }
    }>
  }>(token, "/me/player/recently-played?limit=20")
  // A track on repeat shows once
  return items
    .filter(
      (item, index) =>
        item.track.external_urls.spotify !==
        items[index - 1]?.track.external_urls.spotify
    )
    .slice(0, RECENT_LIMIT)
    .map(({ track, played_at }) => ({
      title: track.name,
      artists: track.artists.map(({ name }) => name).join(", "),
      url: track.external_urls.spotify,
      albumArt: smallImage(track.album.images),
      playedAt: played_at,
    }))
}

/**
 * Top artists and tracks for each listening period, plus the last few tracks
 * played, or null when Spotify isn't connected or the token lacks the
 * user-top-read scope.
 */
export const getSpotifyStats = createServerFn({ method: "GET" }).handler(
  async (): Promise<SpotifyStats | null> => {
    try {
      const token = await getAccessToken()
      if (!token) return null
      const [[short, medium, long], recent] = await Promise.all([
        Promise.all(SPOTIFY_RANGES.map((range) => getTop(token, range))),
        // Older tokens lack this scope; the top lists still show without it
        getRecent(token).catch(() => null),
      ])
      return {
        top: { short_term: short, medium_term: medium, long_term: long },
        recent,
      }
    } catch (error) {
      console.error("Spotify stats unavailable:", error)
      return null
    }
  }
)
