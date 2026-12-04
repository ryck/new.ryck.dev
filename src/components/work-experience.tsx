import { BriefcaseBusinessIcon, CodeIcon, InfinityIcon } from "lucide-react"
import { cn } from "cn"
import { revealStyle, slug } from "@/components/terminal"
import { Badge } from "@/components/ui/badge"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Separator } from "@/components/ui/separator"
import type { Role } from "@/content/resume"
import { groupByCompany, period } from "@/lib/experience"
import { Flag } from "@/components/flags/flag"

// Country names for the flags' alt text, like "Spain"
const regions = new Intl.DisplayNames("en", { type: "region" })

// Adapted from chanhdai.com's Work Experience component
// (https://chanhdai.com/components/work-experience-component), on the site's
// Base UI collapsible and with CSS in place of its motion and markdown parts

/**
 * Roles grouped by company on a vertical line. Each role expands to show its
 * highlights; the first `openRoles` start open.
 */
export function WorkExperience({
  roles,
  openRoles = 0,
  className,
}: {
  /** Newest first */
  roles: Array<Role>
  openRoles?: number
  className?: string
}) {
  return (
    <div className={cn("flex flex-col", className)}>
      {groupByCompany(roles).map((company, index) => (
        <section
          key={`${company.name}-${company.roles[0].start}`}
          data-reveal
          style={revealStyle(index)}
          className="flex flex-col gap-4 py-4"
        >
          <div className="flex items-center gap-3 print:break-after-avoid">
            <div className="flex size-6 shrink-0 items-center justify-center">
              {company.logo ? (
                // Each logo has its own opaque square background, so nothing
                // shows round its edges. The ring edges the white ones against
                // the light page; on dark it would frame the dark ones
                <img
                  src={company.logo}
                  alt=""
                  width={24}
                  height={24}
                  loading="lazy"
                  className="size-6 rounded-md object-contain ring-1 ring-border dark:ring-0"
                />
              ) : (
                <span className="flex size-2 rounded-full bg-muted-foreground/40" />
              )}
            </div>
            {/* Linkable, like /resume#pwc */}
            <h3 id={slug(company.name)} className="text-lg/snug font-semibold">
              {company.url ? (
                <a
                  href={company.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-border underline-offset-4 hover:decoration-foreground"
                >
                  {company.name}
                </a>
              ) : (
                company.name
              )}
              {company.now && (
                <span className="ms-1.5 text-sm font-normal text-muted-foreground">
                  {" "}
                  now {company.now}
                </span>
              )}
              {company.closed && (
                <span className="ms-1.5 text-sm font-normal text-muted-foreground">
                  {" "}
                  closed
                </span>
              )}
            </h3>
            {company.country && (
              <Flag
                code={company.country}
                width={16}
                alt={`In ${regions.of(company.country.toUpperCase())}`}
                className="rounded-xs"
              />
            )}
            {!company.roles[0].end && (
              <span className="relative flex items-center justify-center">
                <span className="absolute inline-flex size-3 rounded-full bg-primary opacity-50 motion-safe:animate-ping print:hidden" />
                <span className="relative inline-flex size-2 rounded-full bg-primary" />
                <span className="sr-only">Current employer</span>
              </span>
            )}
          </div>

          {/* The line joins the role icons; the last role masks off the part below its icon */}
          <div className="relative flex flex-col gap-4 before:absolute before:start-3 before:h-full before:w-px before:bg-border">
            {company.roles.map((role) => (
              <Position
                key={role.start}
                role={role}
                defaultOpen={roles.indexOf(role) < openRoles}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

function Position({ role, defaultOpen }: { role: Role; defaultOpen: boolean }) {
  const { startLabel, endLabel, length } = period(role)
  // A briefcase for management roles, code for the rest
  const RoleIcon = /\bmanager\b/i.test(role.title)
    ? BriefcaseBusinessIcon
    : CodeIcon

  return (
    // Microformats: each role is an h-event within the page's h-resume
    <Collapsible
      defaultOpen={defaultOpen}
      className="p-experience h-event relative last:before:absolute last:before:h-full last:before:w-4 last:before:bg-background"
    >
      <data className="p-location" value={role.company} hidden />
      <CollapsibleTrigger
        className={cn(
          "group/position block w-full text-start select-none print:break-inside-avoid print:break-after-avoid",
          "relative before:absolute before:-inset-y-1 before:start-7 before:-end-1 before:rounded-lg before:transition-colors hover:before:bg-muted/50",
          "focus-visible:outline-none focus-visible:before:ring-2 focus-visible:before:ring-ring/50"
        )}
      >
        <div className="relative z-1 mb-1 flex items-start gap-3 text-base">
          <div className="flex size-6 shrink-0 items-center justify-center rounded-lg border border-muted-foreground/15 bg-muted text-muted-foreground ring-1 ring-border ring-offset-1 ring-offset-background">
            <RoleIcon aria-hidden="true" className="size-4" />
          </div>
          <h4 className="p-name flex-1 font-medium text-balance">
            {role.title}
          </h4>
          <ChevronsIcon />
        </div>

        <dl className="relative z-1 flex flex-wrap items-center gap-2 ps-9 text-sm text-muted-foreground">
          <div>
            <dt className="sr-only">Employment period</dt>
            <dd className="flex items-center gap-1 tabular-nums">
              <time className="dt-start" dateTime={role.start}>
                {startLabel}
              </time>
              <span aria-hidden="true" className="font-mono">
                —
              </span>
              {role.end ? (
                <time className="dt-end" dateTime={role.end}>
                  {endLabel}
                </time>
              ) : (
                <>
                  <InfinityIcon aria-hidden="true" className="size-4.5" />
                  <span className="sr-only">Present</span>
                </>
              )}
            </dd>
          </div>
          <Separator
            orientation="vertical"
            aria-hidden="true"
            className="data-vertical:h-4 data-vertical:self-center"
          />
          <div>
            <dt className="sr-only">Duration</dt>
            <dd className="tabular-nums">{length}</dd>
          </div>
        </dl>
      </CollapsibleTrigger>

      <CollapsibleContent
        hiddenUntilFound
        // Printed, every role shows its highlights, closed or not
        className="h-(--collapsible-panel-height) overflow-hidden data-ending-style:h-0 data-starting-style:h-0 motion-safe:transition-[height] motion-safe:duration-200 motion-safe:ease-out print:block! print:h-auto! print:[content-visibility:visible]!"
      >
        <ul className="p-description flex list-disc flex-col gap-1.5 ps-14 pt-3 text-sm text-muted-foreground marker:text-border">
          {role.highlights.map((highlight) => (
            <li key={highlight} className="print:break-inside-avoid">
              {highlight}
            </li>
          ))}
        </ul>
      </CollapsibleContent>

      {role.tags && (
        <ul className="flex flex-wrap gap-1.5 ps-9 pt-3 print:break-before-avoid">
          {role.tags.map((tag) => (
            <li key={tag} className="flex">
              <Badge variant="outline" className="font-mono">
                {tag}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </Collapsible>
  )
}

/**
 * Chevrons that point apart while closed and together while open: each one
 * flips in place, which the original animates with motion.
 */
function ChevronsIcon() {
  const chevron =
    "[transform-box:fill-box] origin-center group-data-panel-open/position:scale-y-[-1] motion-safe:transition-transform motion-safe:duration-150"
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-lh w-4 shrink-0 text-muted-foreground print:hidden"
    >
      <path d="M7 15L12 20L17 15" className={chevron} />
      <path d="M7 9L12 4L17 9" className={chevron} />
    </svg>
  )
}
