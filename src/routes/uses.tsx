import { createFileRoute } from "@tanstack/react-router"
import { TerminalSection, revealStyle } from "@/components/terminal"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@/components/ui/item"
import { site } from "@/content/site"
import { toolGroups } from "@/content/uses"
import { shareMeta } from "@/lib/og"

const description =
  "The hardware on my desk and the software I use the most: apps, utilities, development tools and dotfiles."

export const Route = createFileRoute("/uses")({
  head: () => ({
    meta: [
      ...shareMeta({
        title: "Uses",
        description,
        meta: "ryck.dev/uses",
        path: "/uses",
      }),
      { title: `Uses - ${site.brand}` },
      { name: "description", content: description },
    ],
  }),
  component: Uses,
})

const external = { target: "_blank", rel: "noopener noreferrer" } as const

function Uses() {
  return (
    <main className="mx-auto flex max-w-page flex-col px-6 pb-24">
      <section className="flex flex-col gap-3 pt-18 pb-4">
        <h1 className="text-4xl font-semibold tracking-tight">Uses</h1>
        <p className="text-base text-muted-foreground">
          The hardware on my desk, and the software I use the most, picked from
          what I actually open on my Mac and type in my terminal.
        </p>
      </section>

      {toolGroups.map(({ label, command, tools }, index) => (
        <TerminalSection
          key={label}
          label={label}
          command={command}
          className={index === 0 ? "pt-8" : "pt-14"}
        >
          <ItemGroup className="grid gap-2 sm:grid-cols-2">
            {tools.map(({ name, description: what, url }, toolIndex) => (
              <li
                key={name}
                data-reveal
                style={revealStyle(toolIndex)}
                className="grid"
              >
                <Item
                  variant="outline"
                  className="rounded-lg bg-card p-4"
                  render={<a href={url} {...external} />}
                >
                  <ItemContent className="min-w-0">
                    <ItemTitle className="text-sm group-hover/item:text-primary">
                      {name}
                    </ItemTitle>
                    <ItemDescription className="text-sm">
                      {what}
                    </ItemDescription>
                  </ItemContent>
                </Item>
              </li>
            ))}
          </ItemGroup>
        </TerminalSection>
      ))}
    </main>
  )
}
