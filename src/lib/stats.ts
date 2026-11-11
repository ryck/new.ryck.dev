import { createServerFn } from "@tanstack/react-start"

// Rick's birth, in UK time (GMT in November)
const BIRTH = new Date(Date.UTC(1979, 10, 15, 7, 30))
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
  topRepos: Array<{ name: string; stars: number; url: string }>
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

/** Public GitHub numbers for @ryck, or null if GitHub can't be reached. */
export const getGitHubStats = createServerFn({ method: "GET" }).handler(
  async (): Promise<GitHubStats | null> => {
    try {
      const [user, repos, commits] = await Promise.all([
        github<{ public_repos: number; followers: number }>("/users/ryck"),
        github<
          Array<{
            name: string
            fork: boolean
            stargazers_count: number
            forks_count: number
            html_url: string
          }>
        >("/users/ryck/repos?per_page=100&type=owner"),
        // One search call instead of counting commits repo by repo
        github<{ total_count: number }>(
          "/search/commits?q=author:ryck&per_page=1"
        ).catch(() => null),
      ])

      return {
        publicRepos: user.public_repos,
        followers: user.followers,
        stars: repos.reduce((sum, repo) => sum + repo.stargazers_count, 0),
        forks: repos.reduce((sum, repo) => sum + repo.forks_count, 0),
        commits: commits?.total_count ?? null,
        topRepos: repos
          .filter((repo) => !repo.fork && repo.stargazers_count > 0)
          .toSorted((a, b) => b.stargazers_count - a.stargazers_count)
          .slice(0, 3)
          .map((repo) => ({
            name: repo.name,
            stars: repo.stargazers_count,
            url: repo.html_url,
          })),
      }
    } catch {
      return null
    }
  }
)
