import { createServerFn } from "@tanstack/react-start"

export type GitHubStats = {
  publicRepos: number
  followers: number
  stars: number
  forks: number
  commits: number | null
  /** Main language of each of his own repos, most used first. */
  languages: Array<{ name: string; repos: number }>
  topRepos: Array<{ name: string; stars: number; url: string }>
  /** This site's own repo; null if GitHub didn't say. */
  site: { commits: number; createdAt: string } | null
  /** This year's contribution streaks; null without a GITHUB_TOKEN. */
  contributions: Contributions | null
}

export type Contributions = {
  year: number
  /** Runs of days with at least one contribution, this year only. */
  streaks: { current: number; longest: number }
  busiestDay: { date: string; count: number } | null
  /** Every day of the last 12 months, for the activity heatmap. */
  days: Array<{ date: string; count: number }>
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

function githubHeaders() {
  const token = process.env.GITHUB_TOKEN
  return {
    Accept: "application/vnd.github+json",
    ...(token && { Authorization: `Bearer ${token}` }),
  }
}

async function github<T>(path: string): Promise<T> {
  const response = await fetch(`https://api.github.com${path}`, {
    headers: githubHeaders(),
  })
  if (!response.ok) throw new Error(`GitHub ${path}: ${response.status}`)
  return response.json() as Promise<T>
}

type ContributionCalendar = {
  weeks: Array<{
    contributionDays: Array<{ date: string; contributionCount: number }>
  }>
}

/** Daily counts for the last 12 months, plus streaks and the busiest day so far this year. Only GitHub's GraphQL API has them, and it needs a token. */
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
              weeks { contributionDays { date contributionCount } }
            }
          }
        }
      }`,
      variables: {
        // A day short of a year back, so the calendar holds exactly 12 months
        from: new Date(
          Date.UTC(year - 1, now.getUTCMonth(), now.getUTCDate() + 1)
        ).toISOString(),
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
      }))
    )
    .filter((day) => day.date <= today)
  const thisYear = days.filter((day) => day.date >= `${year}-01-01`)
  const busiest = thisYear.reduce<(typeof days)[number] | null>(
    (max, day) => (day.count > (max?.count ?? 0) ? day : max),
    null
  )
  return {
    year,
    streaks: countStreaks(thisYear),
    busiestDay: busiest && { date: busiest.date, count: busiest.count },
    days,
  }
}

const SITE_REPO = "ryck/ryck.dev"

/**
 * When this site's repo was made, and its commits: one commit a page, so the
 * last page's number in the Link header is the count.
 */
async function getSiteRepo() {
  const [repo, commits] = await Promise.all([
    github<{ created_at: string }>(`/repos/${SITE_REPO}`),
    fetch(`https://api.github.com/repos/${SITE_REPO}/commits?per_page=1`, {
      headers: githubHeaders(),
    }),
  ])
  const last = commits.headers.get("link")?.match(/[?&]page=(\d+)>; rel="last"/)
  if (!commits.ok || !last) throw new Error("GitHub commits: no count")
  return { commits: Number(last[1]), createdAt: repo.created_at }
}

/** Public GitHub numbers for @ryck, or null if GitHub can't be reached. */
export const getGitHubStats = createServerFn({ method: "GET" }).handler(
  async (): Promise<GitHubStats | null> => {
    try {
      const [user, repos, commits, contributions, site] = await Promise.all([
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
        getSiteRepo().catch(() => null),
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
        site,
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
