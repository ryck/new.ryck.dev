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
  if (!clientId || !clientSecret || !refreshToken) return null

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
  if (!response.ok) return null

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
        [...images].reverse().find((image) => image.width >= 88) ?? images[0]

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
