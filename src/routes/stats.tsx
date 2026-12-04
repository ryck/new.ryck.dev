import { createFileRoute } from "@tanstack/react-router"
import { cn } from "cn"
import {
  ActivityIcon,
  AlarmClockIcon,
  AnchorIcon,
  ArmchairIcon,
  AudioWaveformIcon,
  BatteryIcon,
  BedIcon,
  BookMarkedIcon,
  BrainIcon,
  BriefcaseIcon,
  BuildingIcon,
  CakeIcon,
  CalendarDaysIcon,
  CalendarIcon,
  ClockIcon,
  CloudMoonIcon,
  CloudSunIcon,
  CodeIcon,
  ComponentIcon,
  DownloadIcon,
  DropletIcon,
  DumbbellIcon,
  EarthIcon,
  ExternalLinkIcon,
  EyeIcon,
  FileTextIcon,
  FlagIcon,
  FlameIcon,
  FlameKindlingIcon,
  FlaskConicalIcon,
  FootprintsIcon,
  GaugeIcon,
  GlobeIcon,
  GitCommitHorizontalIcon,
  GitForkIcon,
  HeartIcon,
  HeartPulseIcon,
  HistoryIcon,
  HourglassIcon,
  HouseIcon,
  LetterTextIcon,
  ListMusicIcon,
  MapPinIcon,
  MicVocalIcon,
  MilestoneIcon,
  MoonIcon,
  MoonStarIcon,
  MountainIcon,
  MoveHorizontalIcon,
  OrbitIcon,
  PartyPopperIcon,
  PersonStandingIcon,
  PlaneIcon,
  PlaneTakeoffIcon,
  RouteIcon,
  RulerIcon,
  ScaleIcon,
  SigmaIcon,
  SquareActivityIcon,
  StarIcon,
  StethoscopeIcon,
  SunIcon,
  TagIcon,
  ThermometerIcon,
  TicketsPlaneIcon,
  TimerIcon,
  TrendingUpIcon,
  TrophyIcon,
  UsersIcon,
  WavesIcon,
  WindIcon,
  ZapIcon,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import type { ReactNode } from "react"
import type { Format } from "@number-flow/react"
import { AnimatedNumber } from "@/components/animated-number"
import { FlightMap } from "@/components/flight-map"
import { TerminalSection, revealStyle, slug } from "@/components/terminal"
import {
  Card,
  CardAction,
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
import { ActivityHeatmap } from "@/components/ui/activity-heatmap"
import { Flag } from "@/components/flags/flag"
import { useReducedMotion } from "@/hooks/use-reduced-motion"
import { getReducedMotion } from "@/lib/motion"
import { Badge } from "@/components/ui/badge"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Meter, MeterLabel, MeterValue } from "@/components/ui/meter"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"
import { experience } from "@/content/resume"
import { site } from "@/content/site"
import { careerStats } from "@/lib/experience"
import { getFlightStats } from "@/lib/flights"
import type { FlightStats } from "@/lib/flights"
import { getHealthStats } from "@/lib/health"
import type { HealthToday } from "@/lib/health"
import { lifeStats } from "@/lib/life"
import siteStats from "virtual:site-stats"
import { NPM_PACKAGES, getGitHubStats, getNpmStats } from "@/lib/stats"
import type {
  Contributions as ContributionsData,
  GitHubStats,
} from "@/lib/stats"
import { shareMeta } from "@/lib/og"
import { getBlogStats } from "@/lib/posts"
import { SPOTIFY_RANGES, getSpotifyStats } from "@/lib/spotify"
import type { SpotifyRange, SpotifyStats } from "@/lib/spotify"

const description =
  "A few numbers about me: age, career, health, blog, GitHub, npm, Spotify, flights and my trip through space."

export const Route = createFileRoute("/stats")({
  // Computed in the loader so server and client show the same numbers
  loader: async () => {
    const [github, spotify, npm, health, flights] = await Promise.all([
      getGitHubStats(),
      getSpotifyStats(),
      getNpmStats(),
      getHealthStats(),
      getFlightStats(),
    ])
    const now = new Date()
    return {
      life: lifeStats(now),
      career: careerStats(experience, now),
      blog: getBlogStats(),
      github,
      spotify,
      npm,
      health,
      flights,
    }
  },
  head: () => ({
    meta: [
      ...shareMeta({
        title: "Stats",
        description,
        meta: "ryck.dev/stats",
        path: "/stats",
      }),
      { title: `Stats - ${site.brand}` },
      { name: "description", content: description },
    ],
  }),
  headers: () => ({
    "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
  }),
  component: Stats,
})

const compact: Format = { notation: "compact", maximumFractionDigits: 1 }
const monthYear = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})
const fullDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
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

// Times of day in London, like "07:15"
const clock = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/London",
})

const updatedFull = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Europe/London",
})

/** When a section's data last changed: short beside the prompt, in full on hover. */
function Updated({
  at,
  icon: Icon,
  format,
}: {
  at: string
  icon: LucideIcon
  format: Intl.DateTimeFormat
}) {
  const date = new Date(at)
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <time
            dateTime={at}
            className="flex cursor-help items-center gap-1.5 font-mono text-xs text-muted-foreground tabular-nums"
          />
        }
      >
        <Icon aria-hidden="true" className="size-3.5" />
        <span className="sr-only">Updated</span>
        {format.format(date)}
      </TooltipTrigger>
      <TooltipContent>Updated {updatedFull.format(date)}</TooltipContent>
    </Tooltip>
  )
}

function Stat({
  label,
  icon: Icon,
  value,
  format,
  prefix,
  unit,
  note,
  action,
  index,
  children,
  className,
}: {
  label: string
  icon: LucideIcon
  /** Numbers count up as the card comes into view */
  value: ReactNode
  format?: Format
  prefix?: string
  unit?: string
  note?: string
  action?: ReactNode
  index: number
  /** Shown beside the value, filling the rest of the line */
  children?: ReactNode
  className?: string
}) {
  return (
    <Card data-reveal style={revealStyle(index)} className={className}>
      <CardHeader>
        <CardDescription className="flex items-center gap-1.5">
          <Icon aria-hidden="true" className="size-3.5" />
          {label}
        </CardDescription>
        <CardTitle
          className={cn(
            "text-3xl font-semibold tracking-tight tabular-nums",
            children && "flex items-center gap-4"
          )}
        >
          <span className="shrink-0">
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
          </span>
          {children && <div className="min-w-0 flex-1">{children}</div>}
        </CardTitle>
        {action && <CardAction>{action}</CardAction>}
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

const days = (count: number) => (count === 1 ? "day" : "days")

/** The last 12 months of contributions, day by day. Too wide for phones. */
function Activity({ contributions }: { contributions: ContributionsData }) {
  const { days: activity } = contributions

  return (
    <Card data-reveal className="max-lg:hidden">
      <CardHeader>
        <CardDescription className="flex items-center gap-1.5">
          <CalendarDaysIcon aria-hidden="true" className="size-3.5" />
          Contributions
        </CardDescription>
        <CardAction>
          <Badge>Last 12 months</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ActivityHeatmap
          data={activity}
          startDate={activity.at(0)?.date}
          endDate={activity.at(-1)?.date}
          weekStartsOn={1}
          summary={(total) =>
            `${total.toLocaleString()} contributions in the last 12 months`
          }
          aria-label="GitHub contributions in the last 12 months"
          className="[&_table]:mx-auto"
        />
      </CardContent>
    </Card>
  )
}

/** Streak cards, placed in the parent's grid after the other GitHub stats. */
function Streaks({ contributions }: { contributions: ContributionsData }) {
  const { streaks, busiestDay, year } = contributions

  return (
    <>
      <Stat
        index={5}
        label="Current streak"
        icon={FlameIcon}
        value={streaks.current}
        unit={days(streaks.current)}
      />
      <Stat
        index={6}
        label="Longest streak"
        icon={TrendingUpIcon}
        value={streaks.longest}
        unit={days(streaks.longest)}
        action={<Badge>In {year}</Badge>}
      />
      {busiestDay && (
        <Stat
          index={7}
          label="Busiest day"
          icon={ZapIcon}
          value={busiestDay.count}
          unit="contributions"
          action={
            // Only when the card has room beside the number
            <Badge
              render={<time dateTime={busiestDay.date} />}
              className="@max-[11rem]/card-header:hidden"
            >
              {fullDate.format(new Date(busiestDay.date))}
            </Badge>
          }
        />
      )}
    </>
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
            <li key={repo.name}>
              <Item
                size="xs"
                render={
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
              >
                <ItemContent>
                  <ItemTitle className="font-mono">{repo.name}</ItemTitle>
                </ItemContent>
                <ItemActions className="text-muted-foreground tabular-nums">
                  ★ {repo.stars}
                </ItemActions>
              </Item>
            </li>
          ))}
        </ItemGroup>
      </CardContent>
    </Card>
  )
}

const whole: Format = { maximumFractionDigits: 0 }
const oneDecimal: Format = { maximumFractionDigits: 1 }

type HealthStat = {
  label: string
  icon: LucideIcon
  value: number | null | undefined
  format?: Format
  unit?: string
  note?: string
}

/** Everything the phone sends, grouped; anything not measured today is left out. */
function healthGroups({ metrics, sleep }: HealthToday) {
  const groups: Array<{
    title: string
    icon: LucideIcon
    stats: Array<HealthStat>
  }> = [
    {
      title: "Activity",
      icon: DumbbellIcon,
      stats: [
        { label: "Steps", icon: FootprintsIcon, value: metrics.steps },
        {
          label: "Distance",
          icon: RouteIcon,
          value: metrics.distanceKm,
          format: oneDecimal,
          unit: "km",
        },
        {
          label: "Active energy",
          icon: FlameKindlingIcon,
          value: metrics.activeEnergyKcal,
          unit: "kcal",
        },
        {
          label: "Resting energy",
          icon: BatteryIcon,
          value: metrics.basalEnergyKcal,
          unit: "kcal",
        },
        {
          label: "Total energy",
          icon: SigmaIcon,
          value: metrics.totalEnergyKcal,
          unit: "kcal",
        },
        {
          label: "Exercise",
          icon: TimerIcon,
          value: metrics.exerciseMinutes,
          unit: "min",
        },
        {
          label: "Flights climbed",
          icon: MountainIcon,
          value: metrics.flightsClimbed,
        },
        {
          label: "Daylight",
          icon: CloudSunIcon,
          value: metrics.daylightMinutes,
          unit: "min",
        },
      ],
    },
    {
      title: "Walking",
      icon: PersonStandingIcon,
      stats: [
        {
          label: "Walking speed",
          icon: GaugeIcon,
          value: metrics.walkingSpeedKmh,
          format: oneDecimal,
          unit: "km/h",
        },
        {
          label: "Step length",
          icon: MoveHorizontalIcon,
          value: metrics.stepLengthCm,
          unit: "cm",
        },
        {
          label: "Walking asymmetry",
          icon: ScaleIcon,
          value: metrics.walkingAsymmetryPercent,
          format: oneDecimal,
          unit: "%",
        },
      ],
    },
    {
      title: "Heart",
      icon: HeartIcon,
      stats: [
        {
          label: "Average heart rate",
          icon: SquareActivityIcon,
          value: metrics.heartRate,
          unit: "bpm",
        },
        {
          label: "Resting heart rate",
          icon: ArmchairIcon,
          value: metrics.restingHeartRate,
          unit: "bpm",
        },
        {
          label: "Walking heart rate",
          icon: ActivityIcon,
          value: metrics.walkingHeartRate,
          unit: "bpm",
        },
        {
          label: "Heart rate variability",
          icon: AudioWaveformIcon,
          value: metrics.heartRateVariability,
          unit: "ms",
        },
      ],
    },
    {
      title: "Vitals",
      icon: StethoscopeIcon,
      stats: [
        {
          label: "Blood oxygen",
          icon: DropletIcon,
          value: metrics.bloodOxygenPercent,
          unit: "%",
        },
      ],
    },
    {
      title: "Sleep",
      icon: BedIcon,
      stats: sleep
        ? [
            {
              label: "Asleep",
              icon: AlarmClockIcon,
              value: sleep.minutes / 60,
              format: oneDecimal,
              unit: "h",
              note: `${clock.format(new Date(sleep.start))} → ${clock.format(new Date(sleep.end))}`,
            },
            {
              label: "Deep",
              icon: AnchorIcon,
              value: sleep.deepMinutes,
              unit: "min",
            },
            {
              label: "REM",
              icon: BrainIcon,
              value: sleep.remMinutes,
              unit: "min",
            },
            {
              label: "Core",
              icon: CloudMoonIcon,
              value: sleep.coreMinutes,
              unit: "min",
            },
            {
              label: "Awake",
              icon: EyeIcon,
              value: sleep.awakeMinutes,
              unit: "min",
            },
            {
              label: "Sleeping heart rate",
              icon: MoonStarIcon,
              value: sleep.heartRate,
              unit: "bpm",
            },
            {
              label: "Respiratory rate",
              icon: WindIcon,
              value: sleep.metrics.respiratoryRate,
              format: oneDecimal,
              unit: "breaths/min",
            },
            {
              label: "Wrist temperature",
              icon: ThermometerIcon,
              value: sleep.metrics.wristTemperature,
              format: oneDecimal,
              unit: "°C",
            },
            {
              label: "Breathing disturbances",
              icon: WavesIcon,
              value: sleep.metrics.breathingDisturbances,
              format: oneDecimal,
            },
          ]
        : [],
    },
  ]
  return groups
    .map((group) => ({
      ...group,
      stats: group.stats.filter(
        (stat): stat is HealthStat & { value: number } => stat.value != null
      ),
    }))
    .filter((group) => group.stats.length > 0)
}

function Health({ health }: { health: HealthToday }) {
  return (
    <TerminalSection
      label="Health"
      command="health-export --today"
      className="pt-12"
      action={<Updated at={health.updatedAt} icon={ClockIcon} format={clock} />}
    >
      <div className="flex flex-col gap-6">
        {healthGroups(health).map((group) => (
          <section
            key={group.title}
            id={`health-${slug(group.title)}`}
            className="flex flex-col gap-3"
          >
            <h3 className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <group.icon aria-hidden="true" className="size-4" />
              {group.title}
            </h3>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {group.stats.map((stat, index) => (
                <Stat key={stat.label} index={index} format={whole} {...stat} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </TerminalSection>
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
            items={stats.recent.map((track) => ({
              key: `${track.url}-${track.playedAt}`,
              title: track.title,
              description: track.artists,
              url: track.url,
              image: track.albumArt,
              playedAt: track.playedAt,
            }))}
          />
        )}
      </div>
    </TerminalSection>
  )
}

/** The flight count, which shows how many were domestic, international and long haul on hover. */
function FlightTypes({ stats }: { stats: FlightStats }) {
  const types = [
    { label: "Domestic", icon: HouseIcon, count: stats.domestic },
    { label: "International", icon: GlobeIcon, count: stats.international },
    {
      label: "Long haul",
      icon: MilestoneIcon,
      count: stats.longHaul,
      note: "4,000 km or more",
    },
  ]
  const summary = types
    .map(({ label, count }) => `${count} ${label.toLowerCase()}`)
    .join(", ")

  return (
    <HoverCard>
      <HoverCardTrigger
        // A button, so it can be reached and opened from the keyboard too
        render={<button type="button" className="cursor-help" />}
      >
        <AnimatedNumber value={stats.flights} />
        {/* The card only shows on hover or focus, so it's read out here too */}
        <span className="sr-only">: {summary}</span>
      </HoverCardTrigger>
      <HoverCardContent
        align="start"
        className="w-56 font-sans text-sm font-normal tracking-normal"
      >
        <dl className="flex flex-col gap-2">
          {types.map(({ label, icon: Icon, count, note }) => (
            <div key={label} className="flex items-center gap-2">
              <Icon
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground"
              />
              <dt className="flex-1">
                {note ? (
                  <>
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <span className="cursor-help" aria-hidden="true" />
                        }
                      >
                        {label}
                      </TooltipTrigger>
                      <TooltipContent>{note}</TooltipContent>
                    </Tooltip>
                    {/* The tooltip only shows on hover, so it's read out here too */}
                    <span className="sr-only">
                      {label} ({note})
                    </span>
                  </>
                ) : (
                  label
                )}
              </dt>
              <dd>
                <Badge className="tabular-nums">{count}</Badge>
              </dd>
            </div>
          ))}
        </dl>
      </HoverCardContent>
    </HoverCard>
  )
}

/** Earth's circumference at the equator */
const EARTH_KM = 40_075

function Flights({ stats }: { stats: FlightStats }) {
  const lists = [
    {
      title: "Top routes",
      icon: RouteIcon,
      unit: "flights",
      items: stats.topRoutes.map(({ route, count }) => ({
        label: route,
        count,
      })),
    },
    {
      title: "Top airlines",
      icon: TicketsPlaneIcon,
      unit: "flights",
      items: stats.topAirlines.map(({ name, count }) => ({
        label: name,
        count,
      })),
    },
    {
      title: "Top airports",
      icon: PlaneTakeoffIcon,
      unit: "visits",
      items: stats.topAirports.map(({ iata, city, count }) => ({
        label: `${iata} · ${city}`,
        count,
      })),
    },
  ]

  return (
    <TerminalSection
      label="Flights"
      command="flighty stats"
      className="pt-12"
      action={
        <Updated at={stats.updatedAt} icon={CalendarIcon} format={fullDate} />
      }
    >
      <div className="flex flex-col gap-3">
        {/* On phones the wide cards take a whole row; dense fills the gaps */}
        <div className="grid grid-flow-dense grid-cols-2 gap-3 sm:grid-cols-3">
          <Stat
            index={0}
            label="Flights"
            icon={PlaneIcon}
            // Pushes from before the types were counted don't have them
            value={
              stats.longHaul === undefined ? (
                stats.flights
              ) : (
                <FlightTypes stats={stats} />
              )
            }
            action={stats.since && <Badge>Since {stats.since}</Badge>}
          />
          <Stat
            index={1}
            label="Distance"
            icon={EarthIcon}
            className="max-sm:col-span-2"
            value={stats.distanceKm}
            unit="km"
            action={
              <Badge>
                {(stats.distanceKm / EARTH_KM).toFixed(1)}× around the Earth
              </Badge>
            }
          />
          <Stat
            index={2}
            label="In the air"
            icon={TimerIcon}
            // Days and hours, like the Flighty app
            value={
              <>
                {stats.hours >= 24 && (
                  <>
                    <AnimatedNumber value={Math.floor(stats.hours / 24)} />
                    <span className="ms-1 me-2 text-sm font-normal text-muted-foreground">
                      d
                    </span>
                  </>
                )}
                <AnimatedNumber value={stats.hours % 24} />
                <span className="ms-1 text-sm font-normal text-muted-foreground">
                  h
                </span>
              </>
            }
          />
          <Stat
            index={3}
            label="Airports"
            icon={MapPinIcon}
            value={stats.airports}
          />
          <Stat
            index={4}
            label="Airlines"
            icon={TicketsPlaneIcon}
            value={stats.airlines}
          />
          <Stat
            index={5}
            label="Countries"
            icon={FlagIcon}
            className="max-sm:col-span-2"
            value={stats.countries}
          />
        </div>
        {/* Missing until the first push that sends them */}
        {stats.routes?.length > 0 && (
          <Card data-reveal className="gap-0 overflow-hidden p-0">
            <h3 className="sr-only">
              Map of the {stats.routes.length} routes I've flown
            </h3>
            <div className="h-80">
              <FlightMap
                routes={stats.routes}
                airports={stats.airportLocations}
              />
            </div>
            {stats.countryVisits?.length > 0 && (
              <CountryTicker countries={stats.countryVisits} />
            )}
          </Card>
        )}
        <div className="grid gap-3 sm:grid-cols-3">
          {lists.map(({ title, icon: Icon, unit, items }) => (
            <Card key={title} data-reveal>
              <CardHeader>
                <CardDescription className="flex items-center gap-1.5">
                  <Icon aria-hidden="true" className="size-3.5" />
                  {title}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {items.map(({ label, count }) => (
                  <Meter
                    key={label}
                    value={count}
                    max={items[0].count}
                    getAriaValueText={() => `${count} ${unit}`}
                  >
                    <MeterLabel className="truncate">{label}</MeterLabel>
                    <MeterValue>{() => count}</MeterValue>
                  </Meter>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </TerminalSection>
  )
}

const visits = (count: number) => (count === 1 ? "visit" : "visits")

// Pixels a millisecond: a slow drift, easy to read
const TICKER_SPEED = 0.03

/**
 * The countries drifting past below the map, most visited first. It's a real
 * scroller, so a trackpad, Shift and the wheel, touch or the keyboard move it
 * too, motion or not. A second copy follows the first, and jumping back by one
 * copy's width loops it without a gap. It pauses while the pointer's over it,
 * and stands still for reduced motion. The edges fade only when there's more
 * that way.
 */
function CountryTicker({
  countries,
}: {
  countries: FlightStats["countryVisits"]
}) {
  const ref = useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const scroller = ref.current
    if (!scroller) return
    // From <html>, as the hook says "full" while the page hydrates
    const loops = !reducedMotion && !getReducedMotion()
    // One copy's width, which is where the second copy starts
    const copyWidth = () => scroller.scrollWidth / 2

    const onScroll = () => {
      // Kept between 1 and one copy past it, so either way has room to go
      if (loops) {
        if (scroller.scrollLeft >= copyWidth() + 1)
          scroller.scrollLeft -= copyWidth()
        else if (scroller.scrollLeft < 1) scroller.scrollLeft += copyWidth()
      }
      const end = scroller.scrollWidth - scroller.clientWidth - 1
      scroller.toggleAttribute("data-more-start", scroller.scrollLeft > 1)
      scroller.toggleAttribute("data-more-end", scroller.scrollLeft < end)
    }
    onScroll()
    scroller.addEventListener("scroll", onScroll, { passive: true })
    const resizes = new ResizeObserver(onScroll)
    resizes.observe(scroller)
    const stopListening = () => {
      scroller.removeEventListener("scroll", onScroll)
      resizes.disconnect()
    }
    if (!loops) return stopListening

    // scrollLeft may round to whole pixels, so the position is kept here
    let position = scroller.scrollLeft
    let hovered = false
    let last: number | undefined
    let frame = 0
    const tick = (now: number) => {
      // Carries on from wherever a hand or a wrap moved it
      const moved = Math.abs(scroller.scrollLeft - position) > 2
      if (hovered || last === undefined || moved) position = scroller.scrollLeft
      else {
        position += (now - last) * TICKER_SPEED
        if (position >= copyWidth() + 1) position -= copyWidth()
        scroller.scrollLeft = position
      }
      last = now
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    const pause = () => (hovered = true)
    const resume = () => (hovered = false)
    scroller.addEventListener("pointerenter", pause)
    scroller.addEventListener("pointerleave", resume)
    return () => {
      cancelAnimationFrame(frame)
      scroller.removeEventListener("pointerenter", pause)
      scroller.removeEventListener("pointerleave", resume)
      stopListening()
    }
  }, [reducedMotion])

  const list = (copy: boolean) => (
    <ul
      aria-hidden={copy || undefined}
      // Wider than the strip, or the loop shows a gap and can't wrap
      className="flex shrink-0 justify-between gap-6 px-3 motion-safe:min-w-[calc(100cqw+2rem)] motion-reduce:data-copy:hidden"
      data-copy={copy || undefined}
    >
      {countries.map(({ code, name, count }) => (
        <li key={code} className="flex items-center gap-2 whitespace-nowrap">
          <Flag
            code={code}
            width={16}
            decorative
            // Clipped sideways, which lazy loading would treat as unseen
            loading="eager"
            className="h-3 w-4 rounded-[2px] ring-1 ring-foreground/10"
          />
          {name}
          <Badge variant="secondary" className="tabular-nums">
            {count}
            <span className="sr-only"> {visits(count)}</span>
          </Badge>
        </li>
      ))}
    </ul>
  )

  return (
    <section
      ref={ref}
      aria-label="Countries I've visited"
      // A scroller has to be reachable from the keyboard, and Safari
      // doesn't focus one by itself
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="@container flex [scrollbar-width:none] overflow-x-auto overscroll-x-contain border-t [mask-image:linear-gradient(to_right,transparent,#000_var(--fade-start),#000_calc(100%-var(--fade-end)),transparent)] py-2 text-sm [--fade-end:0px] [--fade-start:0px] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-more-end:[--fade-end:3rem] data-more-start:[--fade-start:3rem]"
    >
      {list(false)}
      {list(true)}
    </section>
  )
}

function BirthdayBadge({ daysLeft }: { daysLeft: number }) {
  const label =
    daysLeft === 0
      ? "Happy day!"
      : `Birthday in ${daysLeft} ${daysLeft === 1 ? "day" : "days"}`
  return (
    <>
      <Tooltip>
        <TooltipTrigger
          render={
            <Badge className="cursor-help tabular-nums" aria-hidden="true" />
          }
        >
          {daysLeft === 0 ? <PartyPopperIcon /> : `-${daysLeft}`}
        </TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
      {/* The tooltip only shows on hover, so the countdown is read out here too */}
      <span className="sr-only">{label}</span>
    </>
  )
}

function RankBadge({
  rank,
  playedAt: at,
}: {
  rank: number
  playedAt?: string
}) {
  // Lines up with the title, like ItemMedia, when the row has a second line
  const className =
    "tabular-nums group-has-data-[slot=item-description]/item:translate-y-0.5 group-has-data-[slot=item-description]/item:self-start"
  if (!at) {
    return <Badge className={className}>{rank}</Badge>
  }
  const time = playedAt.format(new Date(at))
  return (
    <>
      <Tooltip>
        <TooltipTrigger
          render={<Badge className={cn(className, "cursor-help")} />}
        >
          {rank}
        </TooltipTrigger>
        <TooltipContent>
          <time dateTime={at}>{time}</time>
        </TooltipContent>
      </Tooltip>
      {/* The tooltip only shows on hover, so the time is read out here too */}
      <span className="sr-only">Played {time}</span>
    </>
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
    /** When it was played, shown in a tooltip on the row's number */
    playedAt?: string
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
            <li key={item.key}>
              <Item
                size="xs"
                render={
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
              >
                <RankBadge rank={index + 1} playedAt={item.playedAt} />
                <ItemMedia variant="image" className="size-8">
                  {/* Far down the page, so fetched only as it nears the screen */}
                  {item.image && <img src={item.image} alt="" loading="lazy" />}
                </ItemMedia>
                <ItemContent className="min-w-0">
                  <ItemTitle className="w-full truncate">
                    {item.title}
                  </ItemTitle>
                  {item.description && (
                    <ItemDescription className="truncate">
                      {item.description}
                    </ItemDescription>
                  )}
                </ItemContent>
              </Item>
            </li>
          ))}
        </ItemGroup>
      </CardContent>
    </Card>
  )
}

function Stats() {
  const { life, career, blog, github, spotify, npm, health, flights } =
    Route.useLoaderData()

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
            action={<BirthdayBadge daysLeft={life.daysToBirthday} />}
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

      <TerminalSection label="Career" command="cat ~/resume" className="pt-12">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat
            index={0}
            label="Years"
            icon={BriefcaseIcon}
            value={career.years}
            action={<Badge>Since {career.since}</Badge>}
          />
          <Stat
            index={1}
            label="Companies"
            icon={BuildingIcon}
            value={career.companies}
          />
          <Stat
            index={2}
            label="Current role"
            icon={TimerIcon}
            value={career.current.length}
            action={
              <Badge className="@max-[11rem]/card-header:hidden">
                {career.current.company}
              </Badge>
            }
          />
          <Stat
            index={3}
            label="Longest stay"
            icon={HourglassIcon}
            value={career.longest.years}
            unit="y"
            action={
              <Badge className="@max-[11rem]/card-header:hidden">
                {career.longest.company}
              </Badge>
            }
          />
        </div>
      </TerminalSection>

      {health && <Health health={health} />}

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
            value={blog.posts}
            action={blog.since && <Badge>Since {blog.since}</Badge>}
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
              value={<span className="truncate">{blog.topCategory.name}</span>}
              action={
                <Badge className="@max-[11rem]/card-header:hidden">
                  {blog.topCategory.count} posts
                </Badge>
              }
            />
          )}
        </div>
      </TerminalSection>

      <TerminalSection
        label="This site"
        command="git log --oneline | wc -l"
        className="pt-12"
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {github?.site && (
            <Stat
              index={0}
              label="Commits"
              icon={GitCommitHorizontalIcon}
              value={github.site.commits}
              action={
                <Badge>
                  Since {monthYear.format(new Date(github.site.createdAt))}
                </Badge>
              }
            />
          )}
          <Stat
            index={1}
            label="Tests"
            icon={FlaskConicalIcon}
            value={siteStats.tests}
            action={
              <Badge className="@max-[11rem]/card-header:hidden">
                {siteStats.stories} stories
              </Badge>
            }
          />
          <Stat
            index={2}
            label="Components"
            icon={ComponentIcon}
            value={siteStats.components}
          />
          <Stat
            index={3}
            label="Lines of code"
            icon={CodeIcon}
            value={siteStats.lines}
            format={compact}
          />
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
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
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
              {github.contributions && (
                <Streaks contributions={github.contributions} />
              )}
            </div>
            {github.contributions && (
              <Activity contributions={github.contributions} />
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

      {flights && flights.flights > 0 && <Flights stats={flights} />}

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
