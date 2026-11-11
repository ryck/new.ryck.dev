import { createFileRoute } from "@tanstack/react-router"
import {
  BookMarkedIcon,
  CakeIcon,
  CalendarDaysIcon,
  CalendarIcon,
  CodeIcon,
  ClockIcon,
  EarthIcon,
  FileTextIcon,
  ExternalLinkIcon,
  GitCommitHorizontalIcon,
  GitForkIcon,
  GitGraphIcon,
  LetterTextIcon,
  ListMusicIcon,
  MicVocalIcon,
  MoonIcon,
  RulerIcon,
  StarIcon,
  TagIcon,
  TrophyIcon,
  UsersIcon,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { useState } from "react"
import type { ReactNode } from "react"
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
import { getGitHubStats, lifeStats } from "@/lib/stats"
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
    const [github, spotify] = await Promise.all([
      getGitHubStats(),
      getSpotifyStats(),
    ])
    return {
      life: lifeStats(new Date()),
      blog: getBlogStats(),
      github,
      spotify,
    }
  },
  head: () => ({
    meta: [
      ...ogImageMeta({
        title: "Stats",
        description:
          "A few numbers about me: age, blog, GitHub, Spotify and my trip through space.",
        meta: "ryck.dev/stats",
      }),
      { title: `Stats | ${site.name}` },
      {
        name: "description",
        content:
          "A few numbers about me: age, blog, GitHub, Spotify and my trip through space.",
      },
    ],
  }),
  headers: () => ({
    "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
  }),
  component: Stats,
})

const number = new Intl.NumberFormat("en-GB")
const compact = new Intl.NumberFormat("en-GB", {
  notation: "compact",
  maximumFractionDigits: 1,
})

function Stat({
  label,
  icon: Icon,
  value,
  unit,
  note,
  index,
}: {
  label: string
  icon: LucideIcon
  value: ReactNode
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
          {value}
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
  const { artists, tracks } = stats[range]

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
      <div className="grid gap-3 sm:grid-cols-2">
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
      </div>
    </TerminalSection>
  )
}

function TopList({
  title,
  icon: Icon,
  items,
}: {
  title: string
  icon: LucideIcon
  items: Array<{
    key: string
    title: string
    description?: string
    url: string
    image: string | null
  }>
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
              <span className="w-3 text-muted-foreground tabular-nums">
                {index + 1}
              </span>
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
            </Item>
          ))}
        </ItemGroup>
      </CardContent>
    </Card>
  )
}

function Stats() {
  const { life, blog, github, spotify } = Route.useLoaderData()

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
            value={number.format(life.months)}
          />
          <Stat
            index={2}
            label="Days"
            icon={CalendarDaysIcon}
            value={number.format(life.days)}
          />
        </div>
      </TerminalSection>

      <TerminalSection
        label="Blog"
        command="wc -w ~/blog/*.mdx"
        className="pt-12"
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat
            index={0}
            label="Posts"
            icon={FileTextIcon}
            value={number.format(blog.posts)}
            note={blog.since ? `Since ${blog.since}` : undefined}
          />
          <Stat
            index={1}
            label="Words"
            icon={LetterTextIcon}
            value={compact.format(blog.words)}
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
              value={<span className="truncate">{blog.topCategory.name}</span>}
              note={`${blog.topCategory.count} posts`}
            />
          )}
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
                value={number.format(github.stars)}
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
                value={
                  github.commits === null ? "–" : number.format(github.commits)
                }
              />
            </div>
            {github.contributions && (
              <Contributions contributions={github.contributions} />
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

      {spotify && <Spotify stats={spotify} />}

      <TerminalSection label="Space" command="cat ~/space" className="pt-12">
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat
            index={0}
            label="Moon orbits"
            icon={MoonIcon}
            value={number.format(life.moonOrbits)}
            note="Lunar cycles since I was born"
          />
          <Stat
            index={1}
            label="Moon distance"
            icon={RulerIcon}
            value={`+${life.moonDistanceCm}`}
            unit="cm"
            note="Further away since I was born"
          />
          <Stat
            index={2}
            label="Distance travelled"
            icon={EarthIcon}
            value={compact.format(life.distanceKm)}
            unit="km"
            note="Spinning with the Earth"
          />
        </div>
      </TerminalSection>
    </main>
  )
}
