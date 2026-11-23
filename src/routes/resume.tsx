import { createFileRoute } from "@tanstack/react-router"
import {
  ClockIcon,
  ContactRoundIcon,
  FileTextIcon,
  MailIcon,
  MapPinIcon,
  SendIcon,
} from "lucide-react"
import { cn } from "cn"
import { CopyButton } from "@/components/copy-button"
import { LocalTime } from "@/components/local-time"
import {
  PageContentsBar,
  PageContentsBody,
  usePageContents,
} from "@/components/page-contents"
import { Signature } from "@/components/signature"
import { TerminalSection, revealStyle, slug } from "@/components/terminal"
import { WorkExperience } from "@/components/work-experience"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { experience, resume, skills } from "@/content/resume"
import { site } from "@/content/site"
import type { TableOfContentsItem } from "@/hooks/use-table-of-contents"
import { companyPeriod, groupByCompany } from "@/lib/experience"
import { shareMeta } from "@/lib/og"
import { resumeJsonLd } from "@/lib/structured-data"

// The most recent roles start expanded; older ones open on demand
const OPEN_ROLES = 2

// The page's sections and what's in them, linked by the ids they render with
const sections: Array<TableOfContentsItem> = [
  { id: "experience", title: "Experience", depth: 2 },
  ...groupByCompany(experience).map((company) => ({
    id: slug(company.name),
    title: company.name,
    depth: 3,
    meta: companyPeriod(company),
  })),
  { id: "skills", title: "Skills", depth: 2 },
  ...skills.map(({ name }) => ({
    id: `skills-${slug(name)}`,
    title: name,
    depth: 3,
  })),
]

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
      resumeJsonLd(),
    ],
  }),
  component: Resume,
})

function Resume() {
  const contents = usePageContents(sections)

  return (
    // Microformats (h-resume, h-card, h-event) keep the resume machine-readable, as on ryck.dev
    <main className="h-resume mx-auto flex max-w-page flex-col px-6 pb-24 print:px-0 print:pb-0">
      <section
        className={cn(
          "flex flex-col gap-5 border-b pt-18 pb-10 print:pt-0 print:pb-6",
          // The contents bar, where it shows, is the divider instead
          contents.toc.length > 0 && "max-2xl:border-b-0"
        )}
      >
        {/* The resume's contact; the summary below belongs to the resume, not the card */}
        <div className="p-contact h-card flex flex-col gap-5">
          <data className="u-url" value={site.url} hidden />
          <data className="u-photo" value={`${site.url}/avatar.jpg`} hidden />
          <div className="flex flex-col gap-1">
            <h1 className="p-name text-4xl font-semibold tracking-tight">
              {site.name}
            </h1>
            <p className="p-job-title text-muted-foreground">{resume.title}</p>
          </div>
          <ContactCard />
        </div>
        <div className="p-summary flex flex-col gap-3 text-base text-muted-foreground">
          {resume.about.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>

      <PageContentsBar {...contents} />
      <PageContentsBody {...contents}>
        <TerminalSection
          label="Experience"
          command="ls -lt ~/experience"
          className="pt-10 print:pt-6"
        >
          <WorkExperience roles={experience} openRoles={OPEN_ROLES} />
        </TerminalSection>

        <TerminalSection
          label="Skills"
          command="ls ~/skills"
          className="pt-14 print:pt-8"
        >
          <div className="grid gap-6 sm:grid-cols-2">
            {skills.map(({ name, items, wide }, index) => (
              <div
                key={name}
                data-reveal
                style={revealStyle(index)}
                className={cn(
                  "flex flex-col gap-2 print:break-inside-avoid",
                  wide && "sm:col-span-2"
                )}
              >
                <h3
                  id={`skills-${slug(name)}`}
                  className="text-sm font-semibold"
                >
                  {name}
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {items.map((item) => (
                    <Badge key={item} variant="secondary" className="p-skill">
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </TerminalSection>

        <footer className="flex flex-col items-end gap-2 pt-14 print:break-inside-avoid print:pt-6">
          {/* Paper never scrolls it into view, so print shows it whole */}
          <Signature className="w-28 print:[&_path]:opacity-100! print:[&_path]:[stroke-dasharray:none]!" />
          <p className="border-t pt-2 text-sm font-medium">{site.name}</p>
        </footer>
      </PageContentsBody>
    </main>
  )
}

/** How to reach Rick: email, where and when he is, and his CV and vCard. */
function ContactCard() {
  return (
    <Card>
      {/* On phones the QR code sits beside the details, above the buttons */}
      <CardContent className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-5 sm:gap-x-6">
        <ul className="flex flex-col gap-2 self-start text-sm sm:self-end">
          <li className="flex items-center gap-2.5">
            <MailIcon
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground"
            />
            <a
              href={`mailto:${resume.email}`}
              className="u-email truncate font-medium hover:text-primary"
            >
              {resume.email}
            </a>
            <CopyButton
              value={resume.email}
              label="Copy email address"
              className="print:hidden"
            />
          </li>
          <li className="flex items-center gap-2.5">
            <MapPinIcon
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground"
            />
            <span className="p-locality">{resume.location}</span>
          </li>
          {/* A clock on paper would be stale. Fixed at one line: the rolling
              digits are 2px taller than text, which would nudge the card */}
          <li className="flex h-5 items-center gap-2.5 print:hidden">
            <ClockIcon
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground"
            />
            <LocalTime />
          </li>
        </ul>
        {/* Paper can't follow links; the details above and the QR code stay */}
        <div className="col-start-1 row-start-2 flex flex-wrap gap-2 max-sm:col-end-3 sm:self-start print:hidden">
          <Button
            nativeButton={false}
            render={<a href={`mailto:${resume.email}`} />}
          >
            <SendIcon data-icon="inline-start" />
            Email<span className="max-sm:hidden"> me</span>
          </Button>
          <Button
            variant="outline"
            nativeButton={false}
            render={
              <a
                href={resume.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
              />
            }
          >
            <FileTextIcon data-icon="inline-start" />
            <span className="max-sm:hidden">Download</span> CV
          </Button>
          <Button
            variant="outline"
            nativeButton={false}
            render={<a href="/ryck.vcf" download="Ricardo Gonzalez.vcf" />}
          >
            <ContactRoundIcon data-icon="inline-start" />
            <span className="max-sm:hidden">Download</span> vCard
          </Button>
        </div>
        {/* Dark on white so cameras read it; small on paper, to save room */}
        <img
          src="/QR-vCard.svg"
          alt="QR code with my contact card"
          width={400}
          height={400}
          className="col-start-2 row-start-1 size-20 self-start rounded-lg bg-white p-1.5 sm:row-end-3 sm:size-32 sm:self-center sm:p-2 print:size-20 print:p-1.5"
        />
      </CardContent>
    </Card>
  )
}
