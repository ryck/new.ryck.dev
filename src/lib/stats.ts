import { createServerFn } from "@tanstack/react-start"

// Rick's birth: 15 October 1979, 07:30 (months count from 0, so October is 9)
const BIRTH = new Date(Date.UTC(1979, 9, 15, 7, 30))
const DAY = 24 * 60 * 60 * 1000
const LUNAR_CYCLE_DAYS = 29.5
const MOON_DRIFT_CM_PER_YEAR = 3.8
const EARTH_CIRCUMFERENCE_KM = 40_075
// Earth's orbit is about 940 million km a year
const SUN_ORBIT_KM_PER_DAY = 940_000_000 / 365.25
// The Sun circles the Milky Way at about 230 km/s
const GALAXY_ORBIT_KM_PER_SECOND = 230
const HEARTBEATS_PER_MINUTE = 70

/** Age and "space" numbers for a given moment, using ryck.dev's formulas. */
export function lifeStats(now: Date) {
  let years = now.getUTCFullYear() - BIRTH.getUTCFullYear()
  const birthdayThisYear = new Date(
    Date.UTC(now.getUTCFullYear(), BIRTH.getUTCMonth(), BIRTH.getUTCDate())
  )
  if (now < birthdayThisYear) years -= 1

  let months =
    (now.getUTCFullYear() - BIRTH.getUTCFullYear()) * 12 +
    (now.getUTCMonth() - BIRTH.getUTCMonth())
  if (now.getUTCDate() < BIRTH.getUTCDate()) months -= 1

  const alive = now.getTime() - BIRTH.getTime()
  const days = Math.floor(alive / DAY)

  const nextBirthday =
    now < birthdayThisYear
      ? birthdayThisYear
      : new Date(
          Date.UTC(
            now.getUTCFullYear() + 1,
            BIRTH.getUTCMonth(),
            BIRTH.getUTCDate()
          )
        )
  const daysToBirthday = Math.ceil(
    (nextBirthday.getTime() - now.getTime()) / DAY
  )

  return {
    years,
    months,
    days,
    daysToBirthday,
    moonOrbits: Math.round(days / LUNAR_CYCLE_DAYS),
    moonDistanceCm: Math.round(years * MOON_DRIFT_CM_PER_YEAR),
    distanceKm: days * EARTH_CIRCUMFERENCE_KM,
    sunOrbitKm: (alive / DAY) * SUN_ORBIT_KM_PER_DAY,
    galaxyOrbitKm: (alive / 1000) * GALAXY_ORBIT_KM_PER_SECOND,
    heartbeats: (alive / 60_000) * HEARTBEATS_PER_MINUTE,
  }
}

export type GitHubStats = {
  publicRepos: number
  followers: number
  stars: number
  forks: number
  commits: number | null
  /** Main language of each of his own repos, most used first. */
  languages: Array<{ name: string; repos: number }>
  topRepos: Array<{ name: string; stars: number; url: string }>
  /** This year's contribution calendar; null without a GITHUB_TOKEN. */
  contributions: Contributions | null
}

export type Contributions = {
  year: number
  total: number
  days: Array<{ date: string; count: number; level: number }>
  /** Runs of days with at least one contribution, this year only. */
  streaks: { current: number; longest: number }
  busiestDay: { date: string; count: number } | null
}

/**
 * The current and longest streaks, GitHub-style: a day with no contributions
 * yet today doesn't break the current streak.
 */
function countStreaks(days: Array<{ count: number }>) {
  let longest = 0
  let run = 0
  for (const day of days) {
    run = day.count > 0 ? run + 1 : 0
    longest = Math.max(longest, run)
  }
  const today = days.at(-1)
  const current = today && today.count === 0 ? countRun(days.slice(0, -1)) : run
  return { current, longest }
}

/** Days with contributions at the end of the list. */
function countRun(days: Array<{ count: number }>) {
  const lastEmpty = days.findLastIndex((day) => day.count === 0)
  return days.length - 1 - lastEmpty
}

const TOP_LANGUAGES = 5

/** Repos per main language; anything past the top few is grouped as "Other". */
function countLanguages(repos: Array<{ language: string | null }>) {
  const counts = new Map<string, number>()
  for (const { language } of repos) {
    if (language) counts.set(language, (counts.get(language) ?? 0) + 1)
  }
  const sorted = [...counts]
    .map(([name, count]) => ({ name, repos: count }))
    .toSorted((a, b) => b.repos - a.repos || a.name.localeCompare(b.name))
  if (sorted.length <= TOP_LANGUAGES) return sorted
  const top = sorted.slice(0, TOP_LANGUAGES - 1)
  const other = sorted
    .slice(TOP_LANGUAGES - 1)
    .reduce((sum, language) => sum + language.repos, 0)
  return [...top, { name: "Other", repos: other }]
}

async function github<T>(path: string): Promise<T> {
  const token = process.env.GITHUB_TOKEN
  const response = await fetch(`https://api.github.com${path}`, {
    headers: {
      Accept: "application/vnd.github+json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
  })
  if (!response.ok) throw new Error(`GitHub ${path}: ${response.status}`)
  return response.json() as Promise<T>
}

// GitHub's quartile names, as the 0–4 levels the contribution graph colours by
const CONTRIBUTION_LEVELS = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
} as const

type ContributionCalendar = {
  totalContributions: number
  weeks: Array<{
    contributionDays: Array<{
      date: string
      contributionCount: number
      contributionLevel: keyof typeof CONTRIBUTION_LEVELS
    }>
  }>
}

/** Contributions so far this year. Only GitHub's GraphQL API has them, and it needs a token. */
async function getContributions(now: Date): Promise<Contributions | null> {
  const token = process.env.GITHUB_TOKEN
  if (!token) return null
  const year = now.getUTCFullYear()
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      query: `query ($from: DateTime!, $to: DateTime!) {
        user(login: "ryck") {
          contributionsCollection(from: $from, to: $to) {
            contributionCalendar {
              totalContributions
              weeks { contributionDays { date contributionCount contributionLevel } }
            }
          }
        }
      }`,
      variables: {
        from: new Date(Date.UTC(year, 0, 1)).toISOString(),
        to: now.toISOString(),
      },
    }),
  })
  if (!response.ok) return null
  const { data } = (await response.json()) as {
    data?: {
      user: {
        contributionsCollection: { contributionCalendar: ContributionCalendar }
      }
    }
  }
  const calendar = data?.user.contributionsCollection.contributionCalendar
  if (!calendar) return null
  const today = now.toISOString().slice(0, 10)
  const days = calendar.weeks
    .flatMap((week) =>
      week.contributionDays.map((day) => ({
        date: day.date,
        count: day.contributionCount,
        level: CONTRIBUTION_LEVELS[day.contributionLevel],
      }))
    )
    .filter((day) => day.date <= today)
  const busiest = days.reduce<(typeof days)[number] | null>(
    (max, day) => (day.count > (max?.count ?? 0) ? day : max),
    null
  )
  return {
    year,
    total: calendar.totalContributions,
    days,
    streaks: countStreaks(days),
    busiestDay: busiest && { date: busiest.date, count: busiest.count },
  }
}

/** Public GitHub numbers for @ryck, or null if GitHub can't be reached. */
export const getGitHubStats = createServerFn({ method: "GET" }).handler(
  async (): Promise<GitHubStats | null> => {
    try {
      const [user, repos, commits, contributions] = await Promise.all([
        github<{ public_repos: number; followers: number }>("/users/ryck"),
        github<
          Array<{
            name: string
            fork: boolean
            stargazers_count: number
            forks_count: number
            language: string | null
            html_url: string
          }>
        >("/users/ryck/repos?per_page=100&type=owner"),
        // One search call instead of counting commits repo by repo
        github<{ total_count: number }>(
          "/search/commits?q=author:ryck&per_page=1"
        ).catch(() => null),
        getContributions(new Date()).catch(() => null),
      ])

      return {
        publicRepos: user.public_repos,
        followers: user.followers,
        stars: repos.reduce((sum, repo) => sum + repo.stargazers_count, 0),
        forks: repos.reduce((sum, repo) => sum + repo.forks_count, 0),
        commits: commits?.total_count ?? null,
        languages: countLanguages(repos.filter((repo) => !repo.fork)),
        topRepos: repos
          .filter((repo) => !repo.fork && repo.stargazers_count > 0)
          .toSorted((a, b) => b.stargazers_count - a.stargazers_count)
          .slice(0, 3)
          .map((repo) => ({
            name: repo.name,
            stars: repo.stargazers_count,
            url: repo.html_url,
          })),
        contributions,
      }
    } catch {
      return null
    }
  }
)

/** Packages published on npm. */
export const NPM_PACKAGES = ["rtk-query-devtools"]

export type NpmStats = { week: number; month: number; year: number }

async function npmDownloads(period: string) {
  const counts = await Promise.all(
    NPM_PACKAGES.map(async (name) => {
      const response = await fetch(
        `https://api.npmjs.org/downloads/point/${period}/${name}`
      )
      if (!response.ok) throw new Error(`npm ${name}: ${response.status}`)
      const { downloads } = (await response.json()) as { downloads: number }
      return downloads
    })
  )
  return counts.reduce((sum, count) => sum + count, 0)
}

/** Downloads across all packages, or null if npm can't be reached. */
export const getNpmStats = createServerFn({ method: "GET" }).handler(
  async (): Promise<NpmStats | null> => {
    try {
      const [week, month, year] = await Promise.all(
        ["last-week", "last-month", "last-year"].map(npmDownloads)
      )
      return { week, month, year }
    } catch {
      return null
    }
  }
)
