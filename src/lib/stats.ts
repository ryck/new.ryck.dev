import { createServerFn } from "@tanstack/react-start"

// Rick's birth: 15 October 1979, 07:30 (months count from 0, so October is 9)
const BIRTH = new Date(Date.UTC(1979, 9, 15, 7, 30))
const DAY = 24 * 60 * 60 * 1000
const LUNAR_CYCLE_DAYS = 29.5
const MOON_DRIFT_CM_PER_YEAR = 3.8
const EARTH_CIRCUMFERENCE_KM = 40_075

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

  const days = Math.floor((now.getTime() - BIRTH.getTime()) / DAY)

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
  return {
    year,
    total: calendar.totalContributions,
    days: calendar.weeks.flatMap((week) =>
      week.contributionDays.map((day) => ({
        date: day.date,
        count: day.contributionCount,
        level: CONTRIBUTION_LEVELS[day.contributionLevel],
      }))
    ),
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
