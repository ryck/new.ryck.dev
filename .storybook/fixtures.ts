import type { NowPlaying, SpotifyStats } from "../src/lib/spotify"
import type { GitHubStats, NpmStats } from "../src/lib/stats"

// Sample data for stories, shaped like what the site's APIs return. Images
// are local, so stories work offline

const art = "/avatar.jpg"

export const nowPlaying: NowPlaying = {
  title: "Everything In Its Right Place",
  artists: "Radiohead",
  album: "Kid A",
  albumArt: art,
  url: "https://open.spotify.com/",
}

export const gitHubStats: GitHubStats = {
  publicRepos: 74,
  followers: 112,
  stars: 389,
  forks: 61,
  commits: 4213,
  languages: [
    { name: "TypeScript", repos: 21 },
    { name: "JavaScript", repos: 18 },
    { name: "PHP", repos: 9 },
    { name: "CSS", repos: 6 },
  ],
  topRepos: [
    { name: "MMM-Mobile", stars: 120, url: "https://github.com/ryck" },
    { name: "rtk-query-devtools", stars: 84, url: "https://github.com/ryck" },
    { name: "MMM-TFL-Arrivals", stars: 41, url: "https://github.com/ryck" },
  ],
  contributions: {
    year: 2026,
    streaks: { current: 6, longest: 23 },
    busiestDay: { date: "2026-03-12", count: 41 },
  },
}

export const npmStats: NpmStats = { week: 312, month: 1408, year: 15_220 }

const tracks = [
  ["Everything In Its Right Place", "Radiohead"],
  ["Teardrop", "Massive Attack"],
  ["Windowlicker", "Aphex Twin"],
  ["Roygbiv", "Boards of Canada"],
  ["Svefn-g-englar", "Sigur Rós"],
].map(([title, artists]) => ({
  title: title ?? "",
  artists: artists ?? "",
  url: "https://open.spotify.com/",
  albumArt: art,
}))

const artists = [
  "Radiohead",
  "Massive Attack",
  "Aphex Twin",
  "Boards of Canada",
  "Sigur Rós",
].map((name) => ({ name, url: "https://open.spotify.com/", image: art }))

const top = { artists, tracks }

export const spotifyStats: SpotifyStats = {
  top: { short_term: top, medium_term: top, long_term: top },
  recent: tracks.map((track, index) => ({
    ...track,
    playedAt: new Date(Date.UTC(2026, 10, 14, 18 - index)).toISOString(),
  })),
}
