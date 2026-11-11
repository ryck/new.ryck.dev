import { createFileRoute } from "@tanstack/react-router"
import {
  BookMarkedIcon,
  CakeIcon,
  CalendarDaysIcon,
  CalendarIcon,
  CodeIcon,
  ChartColumnIcon,
  ClockIcon,
  DownloadIcon,
  EarthIcon,
  FileTextIcon,
  ExternalLinkIcon,
  FlameIcon,
  GitCommitHorizontalIcon,
  GitForkIcon,
  GitGraphIcon,
  HeartPulseIcon,
  HistoryIcon,
  LetterTextIcon,
  ListMusicIcon,
  MicVocalIcon,
  MoonIcon,
  OrbitIcon,
  RulerIcon,
  StarIcon,
  SunIcon,
  TagIcon,
  TrendingUpIcon,
  TrophyIcon,
  UsersIcon,
  ZapIcon,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { useState } from "react"
import type { ReactNode } from "react"
import type { Format } from "@number-flow/react"
import { AnimatedNumber } from "@/components/animated-number"
import { TerminalSection, revealStyle } from "@/components/terminal"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { ContributionGraph } from "@/components/smoothui/contribution-graph"
import { Meter, MeterLabel, MeterValue } from "@/components/ui/meter"
import { site } from "@/content/site"
import {
  NPM_PACKAGES,
  getGitHubStats,
  getNpmStats,
  lifeStats,
} from "@/lib/stats"
import type {
  Contributions as ContributionsData,
  GitHubStats,
} from "@/lib/stats"
import { ogImageMeta } from "@/lib/og"
import { getBlogStats } from "@/lib/posts"
import { SPOTIFY_RANGES, getSpotifyStats } from "@/lib/spotify"
import type { SpotifyRange, SpotifyStats } from "@/lib/spotify"

export const Route = createFileRoute("/stats")({
  // Computed in the loader so server and client show the same numbers
  loader: async () => {
    const [github, spotify, npm] = await Promise.all([
      getGitHubStats(),
      getSpotifyStats(),
      getNpmStats(),
    ])
    const now = new Date()
    return {
      life: lifeStats(now),
      blog: getBlogStats(now),
      github,
      spotify,
      npm,
    }
  },
  head: () => ({
    meta: [
      ...ogImageMeta({
        title: "Stats",
        description:
          "A few numbers about me: age, blog, GitHub, npm, Spotify and my trip through space.",
        meta: "ryck.dev/stats",
      }),
      { title: `Stats | ${site.name}` },
      {
        name: "description",
        content:
          "A few numbers about me: age, blog, GitHub, npm, Spotify and my trip through space.",
      },
    ],
  }),
  headers: () => ({
    "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
  }),
  component: Stats,
})

const number = new Intl.NumberFormat("en-GB")
const compact: Format = { notation: "compact", maximumFractionDigits: 1 }
const dayMonth = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
})
// Fixed zone so the server and the browser print the same time
const playedAt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/London",
})

function Stat({
  label,
  icon: Icon,
  value,
  format,
  prefix,
  unit,
  note,
  index,
}: {
  label: string
  icon: LucideIcon
  /** Numbers count up as the card comes into view */
  value: ReactNode
  format?: Format
  prefix?: string
  unit?: string
  note?: string
  index: number
}) {
  return (
    <Card data-reveal style={revealStyle(index)}>
      <CardHeader>
        <CardDescription className="flex items-center gap-1.5">
          <Icon aria-hidden="true" className="size-3.5" />
          {label}
        </CardDescription>
        <CardTitle className="text-3xl font-semibold tracking-tight tabular-nums">
          {typeof value === "number" ? (
            <AnimatedNumber value={value} format={format} prefix={prefix} />
          ) : (
            value
          )}
          {unit && (
            <span className="ms-1 text-sm font-normal text-muted-foreground">
              {unit}
            </span>
          )}
        </CardTitle>
      </CardHeader>
      {note && (
        <CardContent className="text-muted-foreground">{note}</CardContent>
      )}
    </Card>
  )
}

function Languages({
  languages,
}: {
  languages: Array<{ name: string; repos: number }>
}) {
  const total = languages.reduce((sum, language) => sum + language.repos, 0)

  return (
    <Card data-reveal>
      <CardHeader>
        <CardDescription className="flex items-center gap-1.5">
          <CodeIcon aria-hidden="true" className="size-3.5" />
          Languages
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {languages.map(({ name, repos }) => (
          <Meter
            key={name}
            value={repos}
            max={total}
            getAriaValueText={(percent) =>
              `${repos} ${repos === 1 ? "repo" : "repos"}, ${percent}`
            }
          >
            <MeterLabel>{name}</MeterLabel>
            <MeterValue>{(percent) => `${repos} · ${percent}`}</MeterValue>
          </Meter>
        ))}
      </CardContent>
    </Card>
  )
}

function PostsPerYear({
  years,
}: {
  years: Array<{ year: number; posts: number }>
}) {
  const [active, setActive] = useState<(typeof years)[number] | null>(null)
  const max = Math.max(...years.map((entry) => entry.posts))
  const first = years[0]?.year
  const last = years.at(-1)?.year
  // First and last years, plus each decade, keep the axis readable
  const labelled = (year: number) =>
    year === first ||
    year === last ||
    (year % 10 === 0 && year - (first ?? 0) > 2 && (last ?? 0) - year > 2)

  return (
    <Card data-reveal>
      <CardHeader>
        <CardDescription className="flex items-center gap-1.5">
          <ChartColumnIcon aria-hidden="true" className="size-3.5" />
          {active
            ? `${active.posts} ${active.posts === 1 ? "post" : "posts"} in ${active.year}`
            : "Posts per year"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div
          aria-hidden="true"
          className="flex h-32 items-end gap-0.5 border-b"
          onPointerLeave={() => setActive(null)}
        >
          {years.map((entry) => (
            <div
              key={entry.year}
              className="group relative flex h-full flex-1 items-end"
              onPointerEnter={() => setActive(entry)}
            >
              {entry.posts === max && (
                <span className="absolute inset-x-0 -top-1 -translate-y-full text-center text-xs text-muted-foreground tabular-nums">
                  {entry.posts}
                </span>
              )}
              <div
                className="w-full rounded-t-[4px] bg-primary transition-opacity group-hover:opacity-70"
                style={{ height: `${(entry.posts / max) * 100}%` }}
              />
            </div>
          ))}
        </div>
        <div
          aria-hidden="true"
          className="mt-1.5 flex gap-0.5 text-xs text-muted-foreground tabular-nums"
        >
          {years.map(({ year }) => (
            <span key={year} className="relative flex-1">
              {labelled(year) && (
                <span className="absolute start-1/2 -translate-x-1/2">
                  {year}
                </span>
              )}
            </span>
          ))}
        </div>
        <table className="sr-only">
          <caption>Posts per year</caption>
          <thead>
            <tr>
              <th scope="col">Year</th>
              <th scope="col">Posts</th>
            </tr>
          </thead>
          <tbody>
            {years.map((entry) => (
              <tr key={entry.year}>
                <th scope="row">{entry.year}</th>
                <td>{entry.posts}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  )
}

function Contributions({
  contributions,
}: {
  contributions: ContributionsData
}) {
  return (
    <Card data-reveal>
      <CardHeader>
        <CardDescription className="flex items-center gap-1.5">
          <GitGraphIcon aria-hidden="true" className="size-3.5" />
          {number.format(contributions.total)} contributions in{" "}
          {contributions.year}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ContributionGraph
          data={contributions.days}
          year={contributions.year}
        />
      </CardContent>
    </Card>
  )
}

const days = (count: number) => (count === 1 ? "day" : "days")

function Streaks({ contributions }: { contributions: ContributionsData }) {
  const { streaks, busiestDay, year } = contributions

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <Stat
        index={0}
        label="Current streak"
        icon={FlameIcon}
        value={streaks.current}
        unit={days(streaks.current)}
      />
      <Stat
        index={1}
        label="Longest streak"
        icon={TrendingUpIcon}
        value={streaks.longest}
        unit={days(streaks.longest)}
        note={`In ${year}`}
      />
      {busiestDay && (
        <Stat
          index={2}
          label="Busiest day"
          icon={ZapIcon}
          value={busiestDay.count}
          unit="contributions"
          note={dayMonth.format(new Date(busiestDay.date))}
        />
      )}
    </div>
  )
}

function TopRepos({ repos }: { repos: GitHubStats["topRepos"] }) {
  return (
    <Card data-reveal>
      <CardHeader>
        <CardDescription className="flex items-center gap-1.5">
          <TrophyIcon aria-hidden="true" className="size-3.5" />
          Top repos
        </CardDescription>
      </CardHeader>
      {/* Inset so each row's hover background sits inside the card's padding */}
      <CardContent className="px-1.5">
        <ItemGroup className="gap-0">
          {repos.map((repo) => (
            <Item
              key={repo.name}
              size="xs"
              render={
                <a href={repo.url} target="_blank" rel="noopener noreferrer" />
              }
            >
              <ItemContent>
                <ItemTitle className="font-mono">{repo.name}</ItemTitle>
              </ItemContent>
              <ItemActions className="text-muted-foreground tabular-nums">
                ★ {repo.stars}
              </ItemActions>
            </Item>
          ))}
        </ItemGroup>
      </CardContent>
    </Card>
  )
}

const rangeLabels: Record<SpotifyRange, string> = {
  short_term: "4 weeks",
  medium_term: "6 months",
  long_term: "1 year",
}

function Spotify({ stats }: { stats: SpotifyStats }) {
  const [range, setRange] = useState<SpotifyRange>("short_term")
  const { artists, tracks } = stats.top[range]

  return (
    <TerminalSection
      label="Spotify"
      command="spotify top --limit 5"
      className="pt-12"
      action={
        <ToggleGroup
          aria-label="Listening period"
          variant="outline"
          size="sm"
          spacing={0}
          value={[range]}
          onValueChange={(value) => {
            // Ignore deselecting the active item; one period is always picked
            if (value[0]) setRange(value[0] as SpotifyRange)
          }}
        >
          {SPOTIFY_RANGES.map((value) => (
            <ToggleGroupItem key={value} value={value}>
              {rangeLabels[value]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      }
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <TopList
          title="Top artists"
          icon={MicVocalIcon}
          items={artists.map((artist) => ({
            key: artist.url,
            title: artist.name,
            url: artist.url,
            image: artist.image,
          }))}
        />
        <TopList
          title="Top tracks"
          icon={ListMusicIcon}
          items={tracks.map((track) => ({
            key: track.url,
            title: track.title,
            description: track.artists,
            url: track.url,
            image: track.albumArt,
          }))}
        />
        {stats.recent && stats.recent.length > 0 && (
          <TopList
            title="Recently played"
            icon={HistoryIcon}
            ranked={false}
            items={stats.recent.map((track) => ({
              key: `${track.url}-${track.playedAt}`,
              title: track.title,
              description: track.artists,
              url: track.url,
              image: track.albumArt,
              meta: (
                <time dateTime={track.playedAt}>
                  {playedAt.format(new Date(track.playedAt))}
                </time>
              ),
            }))}
          />
        )}
      </div>
    </TerminalSection>
  )
}

function TopList({
  title,
  icon: Icon,
  items,
  ranked = true,
}: {
  title: string
  icon: LucideIcon
  items: Array<{
    key: string
    title: string
    description?: string
    url: string
    image: string | null
    meta?: ReactNode
  }>
  ranked?: boolean
}) {
  return (
    <Card data-reveal>
      <CardHeader>
        <CardDescription className="flex items-center gap-1.5">
          <Icon aria-hidden="true" className="size-3.5" />
          {title}
        </CardDescription>
      </CardHeader>
      {/* Inset so each row's hover background sits inside the card's padding */}
      <CardContent className="px-1.5">
        <ItemGroup className="gap-0">
          {items.map((item, index) => (
            <Item
              key={item.key}
              size="xs"
              render={
                <a href={item.url} target="_blank" rel="noopener noreferrer" />
              }
            >
              {ranked && (
                <span className="w-3 text-muted-foreground tabular-nums">
                  {index + 1}
                </span>
              )}
              <ItemMedia variant="image" className="size-8">
                {item.image && <img src={item.image} alt="" />}
              </ItemMedia>
              <ItemContent className="min-w-0">
                <ItemTitle className="w-full truncate">{item.title}</ItemTitle>
                {item.description && (
                  <ItemDescription className="truncate">
                    {item.description}
                  </ItemDescription>
                )}
              </ItemContent>
              {item.meta && (
                <ItemActions className="text-xs text-muted-foreground tabular-nums">
                  {item.meta}
                </ItemActions>
              )}
            </Item>
          ))}
        </ItemGroup>
      </CardContent>
    </Card>
  )
}

function Stats() {
  const { life, blog, github, spotify, npm } = Route.useLoaderData()

  return (
    <main className="mx-auto flex max-w-page flex-col px-6 pb-24">
      <section className="flex flex-col gap-3 pt-18 pb-4">
        <h1 className="text-4xl font-semibold tracking-tight">Stats</h1>
        <p className="text-base text-muted-foreground">
          A few numbers about me, updated automatically.
        </p>
      </section>

      <TerminalSection label="Age" command="cat ~/age" className="pt-8">
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat
            index={0}
            label="Years"
            icon={CakeIcon}
            value={life.years}
            note={`Birthday in ${life.daysToBirthday} ${life.daysToBirthday === 1 ? "day" : "days"}`}
          />
          <Stat
            index={1}
            label="Months"
            icon={CalendarIcon}
            value={life.months}
          />
          <Stat
            index={2}
            label="Days"
            icon={CalendarDaysIcon}
            value={life.days}
          />
        </div>
      </TerminalSection>

      <TerminalSection
        label="Blog"
        command="wc -w ~/blog/*.mdx"
        className="pt-12"
      >
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat
              index={0}
              label="Posts"
              icon={FileTextIcon}
              value={blog.posts}
              note={blog.since ? `Since ${blog.since}` : undefined}
            />
            <Stat
              index={1}
              label="Words"
              icon={LetterTextIcon}
              value={blog.words}
              format={compact}
            />
            <Stat
              index={2}
              label="Reading time"
              icon={ClockIcon}
              value={Math.round(blog.readingMinutes / 60)}
              unit="h"
            />
            {blog.topCategory && (
              <Stat
                index={3}
                label="Top category"
                icon={TagIcon}
                value={
                  <span className="truncate">{blog.topCategory.name}</span>
                }
                note={`${blog.topCategory.count} posts`}
              />
            )}
          </div>
          {blog.perYear.length > 0 && <PostsPerYear years={blog.perYear} />}
        </div>
      </TerminalSection>

      <TerminalSection
        label="GitHub"
        command="gh api users/ryck"
        className="pt-12"
        action={
          <a
            href="https://github.com/ryck"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            @ryck
            <ExternalLinkIcon className="size-3.5" />
          </a>
        }
      >
        {github ? (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              <Stat
                index={0}
                label="Repos"
                icon={BookMarkedIcon}
                value={github.publicRepos}
              />
              <Stat
                index={1}
                label="Stars"
                icon={StarIcon}
                value={github.stars}
              />
              <Stat
                index={2}
                label="Forks"
                icon={GitForkIcon}
                value={github.forks}
              />
              <Stat
                index={3}
                label="Followers"
                icon={UsersIcon}
                value={github.followers}
              />
              <Stat
                index={4}
                label="Commits"
                icon={GitCommitHorizontalIcon}
                value={github.commits ?? "–"}
              />
            </div>
            {github.contributions && (
              <>
                <Contributions contributions={github.contributions} />
                <Streaks contributions={github.contributions} />
              </>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              {github.languages.length > 0 && (
                <Languages languages={github.languages} />
              )}
              {github.topRepos.length > 0 && (
                <TopRepos repos={github.topRepos} />
              )}
            </div>
          </div>
        ) : (
          <p className="text-muted-foreground">
            GitHub numbers are unavailable right now.
          </p>
        )}
      </TerminalSection>

      {npm && (
        <TerminalSection
          label="npm"
          command={`npm-stat ${NPM_PACKAGES.join(" ")}`}
          className="pt-12"
          action={
            <a
              href="https://www.npmjs.com/~ryck"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              ~ryck
              <ExternalLinkIcon className="size-3.5" />
            </a>
          }
        >
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat
              index={0}
              label="Last week"
              icon={DownloadIcon}
              value={npm.week}
              unit="downloads"
            />
            <Stat
              index={1}
              label="Last month"
              icon={DownloadIcon}
              value={npm.month}
              unit="downloads"
            />
            <Stat
              index={2}
              label="Last year"
              icon={DownloadIcon}
              value={npm.year}
              unit="downloads"
            />
          </div>
        </TerminalSection>
      )}

      {spotify && <Spotify stats={spotify} />}

      <TerminalSection label="Space" command="cat ~/space" className="pt-12">
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat
            index={0}
            label="Moon orbits"
            icon={MoonIcon}
            value={life.moonOrbits}
            note="Lunar cycles since I was born"
          />
          <Stat
            index={1}
            label="Moon distance"
            icon={RulerIcon}
            value={life.moonDistanceCm}
            prefix="+"
            unit="cm"
            note="Further away since I was born"
          />
          <Stat
            index={2}
            label="Distance travelled"
            icon={EarthIcon}
            value={life.distanceKm}
            format={compact}
            unit="km"
            note="Spinning with the Earth"
          />
          <Stat
            index={3}
            label="Around the Sun"
            icon={SunIcon}
            value={life.sunOrbitKm}
            format={compact}
            unit="km"
            note="Riding the Earth's orbit"
          />
          <Stat
            index={4}
            label="Around the galaxy"
            icon={OrbitIcon}
            value={life.galaxyOrbitKm}
            format={compact}
            unit="km"
            note="With the Sun, round the Milky Way"
          />
          <Stat
            index={5}
            label="Heartbeats"
            icon={HeartPulseIcon}
            value={life.heartbeats}
            format={compact}
            note="At about 70 a minute"
          />
        </div>
      </TerminalSection>
    </main>
  )
}
