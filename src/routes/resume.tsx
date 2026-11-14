import { createFileRoute } from "@tanstack/react-router"
import { DownloadIcon, MailIcon } from "lucide-react"
import { cn } from "cn"
import { TerminalSection, revealStyle } from "@/components/terminal"
import { WorkExperience } from "@/components/work-experience"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { experience, resume, skills } from "@/content/resume"
import { site, socialLinks } from "@/content/site"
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
        <WorkExperience roles={experience} openRoles={OPEN_ROLES} />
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
