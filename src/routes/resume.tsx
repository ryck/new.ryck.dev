import { createFileRoute } from "@tanstack/react-router"
import { ChevronDownIcon, DownloadIcon, MailIcon } from "lucide-react"
import { cn } from "cn"
import { TerminalSection, revealStyle } from "@/components/terminal"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  Timeline,
  TimelineConnector,
  TimelineContent,
  TimelineDescription,
  TimelineDot,
  TimelineHeader,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
} from "@/components/ui/timeline"
import { experience, resume, skills } from "@/content/resume"
import type { Role } from "@/content/resume"
import { site, socialLinks } from "@/content/site"
import { formatDate } from "@/lib/dates"
import { shareMeta } from "@/lib/og"

// The most recent roles start expanded; older ones open on demand
const OPEN_ROLES = 2

export const Route = createFileRoute("/resume")({
  head: () => ({
    meta: [
      ...shareMeta({
        title: "Resume",
        description: "Senior Software Engineer / Manager in London, UK.",
        meta: "ryck.dev/resume",
        path: "/resume",
      }),
      { title: `Resume - ${site.brand}` },
      {
        name: "description",
        content: `${site.name}, ${resume.title} in ${resume.location}: experience and skills.`,
      },
    ],
  }),
  component: Resume,
})

const email = socialLinks.find(({ label }) => label === "Email")

/** Labels like "Dec 2025" / "Present" and a length such as "6 yrs 1 mo". */
function period({ start, end }: Role) {
  const startLabel = formatDate(start, "month")
  const endLabel = end ? formatDate(end, "month") : "Present"
  const [startYear, startMonth] = start.split("-").map(Number)
  const [endYear, endMonth] = end
    ? end.split("-").map(Number)
    : [new Date().getUTCFullYear(), new Date().getUTCMonth() + 1]
  // Inclusive of both months, as resumes usually count them
  const months = (endYear - startYear) * 12 + (endMonth - startMonth) + 1
  const years = Math.floor(months / 12)
  const rest = months % 12
  const length = [
    years && `${years} yr${years > 1 ? "s" : ""}`,
    rest && `${rest} mo`,
  ]
    .filter(Boolean)
    .join(" ")
  return { startLabel, endLabel, length }
}

function Resume() {
  return (
    // Microformats (h-resume, h-card, h-event) keep the resume machine-readable, as on ryck.dev
    <main className="h-resume mx-auto flex max-w-page flex-col px-6 pb-24">
      <section className="h-card flex flex-col gap-5 border-b pt-18 pb-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="p-name text-4xl font-semibold tracking-tight">
              {site.name}
            </h1>
            <p className="text-muted-foreground">
              <span className="p-job-title">{resume.title}</span> ·{" "}
              <span className="p-locality">{resume.location}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              size="lg"
              nativeButton={false}
              render={
                <a
                  href={resume.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
            >
              <DownloadIcon data-icon="inline-start" />
              Download PDF
            </Button>
            {email && (
              <Button
                variant="outline"
                size="lg"
                nativeButton={false}
                render={<a href={email.href} className="u-email" />}
              >
                <MailIcon data-icon="inline-start" />
                Email me
              </Button>
            )}
          </div>
        </div>
        <div className="p-summary flex flex-col gap-3 text-base text-muted-foreground">
          {resume.about.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>

      <TerminalSection
        label="Experience"
        command="ls -lt ~/experience"
        className="pt-10"
      >
        {/* Newest first, so the current role is the active step */}
        <Timeline activeIndex={0}>
          {experience.map((role, index) => (
            <RoleEntry
              key={`${role.company}-${role.start}`}
              role={role}
              index={index}
            />
          ))}
        </Timeline>
      </TerminalSection>

      <TerminalSection label="Skills" command="ls ~/skills" className="pt-14">
        <div className="grid gap-6 sm:grid-cols-2">
          {skills.map(({ name, items, wide }, index) => (
            <div
              key={name}
              data-reveal
              style={revealStyle(index)}
              className={cn(
                "p-skill flex flex-col gap-2",
                wide && "sm:col-span-2"
              )}
            >
              <h3 className="text-sm font-semibold">{name}</h3>
              <div className="flex flex-wrap gap-1.5">
                {items.map((item) => (
                  <Badge key={item} variant="secondary">
                    {item}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      </TerminalSection>
    </main>
  )
}

function RoleEntry({ role, index }: { role: Role; index: number }) {
  const { startLabel, endLabel, length } = period(role)

  return (
    <TimelineItem
      data-reveal
      style={revealStyle(index)}
      className="p-experience h-event"
    >
      {/* Timeline works out positions after hydration; we already know them,
          so the current role's dot and the connectors render on the server too */}
      <TimelineDot
        className={cn("mt-1", index === 0 && "border-primary bg-primary")}
      />
      <TimelineConnector forceMount={index < experience.length - 1} />
      <TimelineContent
        render={
          <Collapsible
            defaultOpen={index < OPEN_ROLES}
            className="flex min-w-0 flex-col gap-3"
          />
        }
      >
        <TimelineHeader className="flex-row flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- TimelineTitle renders its children inside this h3 */}
          <TimelineTitle render={<h3 />} className="text-base font-semibold">
            <span className="p-name">{role.title}</span>{" "}
            <span className="font-normal text-muted-foreground">at</span>{" "}
            {role.url ? (
              <a
                href={role.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-location underline decoration-border underline-offset-4 hover:decoration-foreground"
              >
                {role.company}
              </a>
            ) : (
              <span className="p-location">{role.company}</span>
            )}
          </TimelineTitle>
          <p className="font-mono text-xs text-muted-foreground">
            <TimelineTime className="dt-start text-xs" dateTime={role.start}>
              {startLabel}
            </TimelineTime>
            {" – "}
            {role.end ? (
              <TimelineTime className="dt-end text-xs" dateTime={role.end}>
                {endLabel}
              </TimelineTime>
            ) : (
              endLabel
            )}
            <span className="ms-2 opacity-70">· {length}</span>
          </p>
        </TimelineHeader>
        <TimelineDescription
          render={
            <CollapsibleContent
              hiddenUntilFound
              className="h-(--collapsible-panel-height) overflow-hidden data-ending-style:h-0 data-starting-style:h-0 motion-safe:transition-[height] motion-safe:duration-200 motion-safe:ease-out"
            />
          }
          className="text-sm"
        >
          <div className="flex flex-col gap-3 pb-1">
            <ul className="p-description flex list-disc flex-col gap-1.5 ps-5 text-muted-foreground marker:text-border">
              {role.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
            {role.tags && (
              <div className="flex flex-wrap gap-1.5">
                {role.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </TimelineDescription>
        <CollapsibleTrigger
          render={
            <Button variant="link" size="xs" className="self-start px-0" />
          }
          className="group/trigger text-muted-foreground"
        >
          <span className="group-data-panel-open/trigger:hidden">
            Show details
          </span>
          <span className="hidden group-data-panel-open/trigger:inline">
            Hide details
          </span>
          <ChevronDownIcon
            data-icon="inline-end"
            className="group-data-panel-open/trigger:rotate-180 motion-safe:transition-transform"
          />
        </CollapsibleTrigger>
      </TimelineContent>
    </TimelineItem>
  )
}
