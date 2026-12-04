import { createFileRoute } from "@tanstack/react-router"
import { cn } from "cn"
import { useEffect, useState } from "react"
import { TerminalSection, revealStyle } from "@/components/terminal"
import { Button } from "@/components/ui/button"
import { CopyStateIcon } from "@/components/copy-button"
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { site } from "@/content/site"
import { animatedIcons, lucideIcons } from "@/lib/icons"
import type { Icon } from "@/lib/icons"
import { shareMeta } from "@/lib/og"

const description =
  "Lucide-style icons I've drawn, plus animated icons based on Lucide. Copy them as JSX or SVG."

export const Route = createFileRoute("/icons")({
  head: () => ({
    meta: [
      ...shareMeta({
        title: "Icons",
        description,
        meta: "ryck.dev/icons",
        path: "/icons",
      }),
      { title: `Icons - ${site.brand}` },
      { name: "description", content: description },
    ],
  }),
  component: Icons,
})

const sizes = [
  { px: 16, className: "[&>svg]:size-4" },
  { px: 24, className: "[&>svg]:size-6" },
  { px: 48, className: "[&>svg]:size-12" },
  { px: 96, className: "[&>svg]:size-24" },
  // Only on large screens; below that the two-column cards are too narrow for all five sizes
  { px: 128, className: "[&>svg]:size-32", largeOnly: true },
] as const

function Icons() {
  return (
    <main className="mx-auto flex max-w-page flex-col px-6 pb-24">
      <section className="flex flex-col gap-3 pt-18 pb-4">
        <h1 className="text-4xl font-semibold tracking-tight">Icons</h1>
        <p className="text-base text-muted-foreground">
          Icons I&apos;ve made, free to use. Copy any of them as a React
          component or plain SVG.
        </p>
      </section>

      <TerminalSection
        label="Lucide"
        command="ls ~/icons/lucide"
        className="pt-8"
      >
        <p className="text-muted-foreground">
          Drawn for{" "}
          <a
            href="https://lucide.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline underline-offset-4"
          >
            Lucide
          </a>{" "}
          but not released yet, and a few that are just mine. They follow
          Lucide&apos;s guidelines (24×24 grid, 2px strokes, round caps and
          joins) and use <code>currentColor</code>, so they take the text
          colour.
        </p>
        <IconGrid icons={lucideIcons} />
      </TerminalSection>

      <TerminalSection
        label="Animated"
        command="ls ~/icons/animated"
        className="pt-14"
      >
        <p className="text-muted-foreground">
          Based on Lucide icons, but with their own colours and motion, made
          with CSS and SVG animation. No JavaScript needed.
        </p>
        <IconGrid icons={animatedIcons} />
      </TerminalSection>
    </main>
  )
}

function IconGrid({ icons }: { icons: Array<Icon> }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {icons.map((icon, index) => (
        <Card key={icon.name} size="sm" data-reveal style={revealStyle(index)}>
          <CardHeader>
            <CardTitle className="font-mono">{icon.name}</CardTitle>
            <CardAction className="flex gap-2">
              <CopyButton label="JSX" name={icon.name} value={icon.jsx} />
              <CopyButton label="SVG" name={icon.name} value={icon.svg} />
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-wrap items-end justify-center gap-6">
            {sizes.map((size) => (
              <figure
                key={size.px}
                className={cn(
                  "flex flex-col items-center gap-2",
                  "largeOnly" in size && "max-lg:hidden"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn("flex", size.className)}
                  // Our own SVG files from src/content/icons, inlined so
                  // currentColor and the CSS animations work
                  // oxlint-disable-next-line react/no-danger
                  dangerouslySetInnerHTML={{ __html: icon.svg }}
                />
                <figcaption className="font-mono text-xs text-muted-foreground">
                  {size.px}
                </figcaption>
              </figure>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function CopyButton({
  label,
  name,
  value,
}: {
  label: string
  name: string
  value: string
}) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) {
      return
    }
    const timeout = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timeout)
  }, [copied])

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        aria-label={`Copy ${name} as ${label}`}
        data-copied={copied || undefined}
        // The same tick as the site's other copy buttons, bigger and green
        className="group/copy"
        onClick={() => {
          navigator.clipboard
            .writeText(value)
            .then(() => setCopied(true))
            .catch(() => {})
        }}
      >
        <span
          data-icon="inline-start"
          className="grid size-3 place-items-center *:col-start-1 *:row-start-1 group-data-copied/copy:scale-125 *:last:text-green-600 motion-safe:transition-[scale] motion-safe:duration-200 dark:*:last:text-green-500"
        >
          <CopyStateIcon />
        </span>
        {label}
      </Button>
      <span aria-live="polite" className="sr-only">
        {copied ? `Copied ${name} as ${label}` : ""}
      </span>
    </>
  )
}
