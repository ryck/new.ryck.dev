import { createFileRoute } from "@tanstack/react-router"
import { ExternalLinkIcon } from "lucide-react"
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
  ItemGroup,
  ItemTitle,
} from "@/components/ui/item"
import { site } from "@/content/site"
import { getGitHubStats, lifeStats } from "@/lib/stats"
import { ogImageMeta } from "@/lib/og"

export const Route = createFileRoute("/stats")({
  // Computed in the loader so server and client show the same numbers
  loader: async () => ({
    life: lifeStats(new Date()),
    github: await getGitHubStats(),
  }),
  head: () => ({
    meta: [
      ...ogImageMeta({
        title: "Stats",
        description:
          "A few numbers about me: age, GitHub and my trip through space.",
        meta: "ryck.dev/stats",
      }),
      { title: `Stats | ${site.name}` },
      {
        name: "description",
        content:
          "A few numbers about me: age, GitHub and my trip through space.",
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
  value,
  unit,
  note,
  index,
}: {
  label: string
  value: ReactNode
  unit?: string
  note?: string
  index: number
}) {
  return (
    <Card data-reveal style={revealStyle(index)}>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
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

function Stats() {
  const { life, github } = Route.useLoaderData()

  return (
    <main className="mx-auto flex max-w-180 flex-col px-6 pb-24">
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
            value={life.years}
            note={`Birthday in ${life.daysToBirthday} ${life.daysToBirthday === 1 ? "day" : "days"}`}
          />
          <Stat index={1} label="Months" value={number.format(life.months)} />
          <Stat index={2} label="Days" value={number.format(life.days)} />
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
              <Stat index={0} label="Repos" value={github.publicRepos} />
              <Stat
                index={1}
                label="Stars"
                value={number.format(github.stars)}
              />
              <Stat index={2} label="Forks" value={github.forks} />
              <Stat index={3} label="Followers" value={github.followers} />
              <Stat
                index={4}
                label="Commits"
                value={
                  github.commits === null ? "–" : number.format(github.commits)
                }
              />
            </div>
            {github.topRepos.length > 0 && (
              <ItemGroup data-reveal className="gap-0 rounded-xl border">
                {github.topRepos.map((repo) => (
                  <Item
                    key={repo.name}
                    className="rounded-none first:rounded-t-[calc(var(--radius-xl)-1px)] last:rounded-b-[calc(var(--radius-xl)-1px)]"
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
                ))}
              </ItemGroup>
            )}
          </div>
        ) : (
          <p className="text-muted-foreground">
            GitHub numbers are unavailable right now.
          </p>
        )}
      </TerminalSection>

      <TerminalSection label="Space" command="cat ~/space" className="pt-12">
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat
            index={0}
            label="Moon orbits"
            value={number.format(life.moonOrbits)}
            note="Lunar cycles since I was born"
          />
          <Stat
            index={1}
            label="Moon distance"
            value={`+${life.moonDistanceCm}`}
            unit="cm"
            note="Further away since I was born"
          />
          <Stat
            index={2}
            label="Distance travelled"
            value={compact.format(life.distanceKm)}
            unit="km"
            note="Spinning with the Earth"
          />
        </div>
      </TerminalSection>
    </main>
  )
}
