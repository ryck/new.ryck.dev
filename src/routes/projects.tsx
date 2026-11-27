import { Link, createFileRoute } from "@tanstack/react-router"
import { ArrowUpRightIcon } from "lucide-react"
import { TerminalSection, revealStyle } from "@/components/terminal"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
import {
  collaborations,
  featuredProjects,
  magicMirrorModules,
  moduleUrl,
} from "@/content/projects"
import { site } from "@/content/site"
import { shareMeta } from "@/lib/og"

/** Built from featuredProjects so share text lists new projects on its own. */
const projectNames = `${featuredProjects.map(({ name }) => name).join(", ")} and more...`

export const Route = createFileRoute("/projects")({
  head: () => ({
    meta: [
      ...shareMeta({
        title: "Projects",
        description: projectNames,
        meta: "ryck.dev/projects",
        path: "/projects",
      }),
      { title: `Projects - ${site.brand}` },
      {
        name: "description",
        content: projectNames,
      },
    ],
  }),
  component: Projects,
})

const external = { target: "_blank", rel: "noopener noreferrer" } as const

function Projects() {
  return (
    <main className="mx-auto flex max-w-page flex-col px-6 pb-24">
      <section className="flex flex-col gap-3 pt-18 pb-4">
        <h1 className="text-4xl font-semibold tracking-tight">Projects</h1>
        <p className="text-base text-muted-foreground">
          A selection of my personal and professional projects. I enjoy working
          on web applications, open source and creative experiments.
        </p>
      </section>

      <TerminalSection
        label="Projects"
        command="ls ~/projects"
        className="pt-8"
      >
        <div className="flex flex-col gap-4">
          {featuredProjects.map((project, index) => (
            <Item
              key={project.name}
              variant="outline"
              data-reveal
              style={revealStyle(index)}
              className="items-start gap-4 rounded-lg bg-card p-4"
            >
              <ItemMedia className="hidden md:flex">
                <img
                  src={project.logo}
                  alt=""
                  width={64}
                  height={64}
                  className="size-16"
                />
              </ItemMedia>
              <ItemContent className="min-w-0 gap-2">
                <ItemTitle className="text-base">
                  <a
                    href={project.url}
                    {...external}
                    className="group/title inline-flex items-center gap-1 hover:text-primary"
                  >
                    {project.name}
                    <ArrowUpRightIcon className="size-4 text-muted-foreground group-hover/title:text-primary motion-safe:transition-transform motion-safe:group-hover/title:translate-x-0.5 motion-safe:group-hover/title:-translate-y-0.5" />
                  </a>
                </ItemTitle>
                <ItemDescription className="line-clamp-none text-sm">
                  {project.description}
                </ItemDescription>
                <div className="flex flex-wrap gap-2 pt-1">
                  {project.links.map((link) => (
                    <Button
                      key={link.href}
                      variant="outline"
                      size="sm"
                      nativeButton={false}
                      render={<a href={link.href} {...external} />}
                    >
                      {link.label}
                    </Button>
                  ))}
                </div>
              </ItemContent>
              <ItemActions className="basis-full flex-wrap gap-1.5 sm:max-w-72 sm:basis-auto sm:justify-end">
                {project.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </ItemActions>
            </Item>
          ))}
        </div>
      </TerminalSection>

      <TerminalSection
        label="MagicMirror² modules"
        command="ls ~/projects/magicmirror"
        className="pt-14"
      >
        <p className="text-muted-foreground">
          Modules I&apos;ve written for{" "}
          <a
            href="https://magicmirror.builders"
            {...external}
            className="text-primary underline underline-offset-4"
          >
            MagicMirror²
          </a>
          , the open-source smart mirror platform.
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {magicMirrorModules.map((module, index) => (
            <Card key={module.name} data-reveal style={revealStyle(index)}>
              <CardHeader>
                <CardTitle className="font-mono">
                  <a
                    href={moduleUrl(module.name)}
                    {...external}
                    className="hover:text-primary"
                  >
                    {module.name}
                  </a>
                </CardTitle>
                <CardDescription className="text-sm">
                  {module.description}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </TerminalSection>

      <TerminalSection
        label="Collaborator"
        command="git log --author=ryck"
        className="pt-14"
      >
        {collaborations.map((collaboration) => (
          <Card key={collaboration.name} data-reveal>
            <CardHeader>
              <CardTitle className="text-base">
                <a
                  href={collaboration.url}
                  {...external}
                  className="hover:text-primary"
                >
                  {collaboration.name}
                </a>
              </CardTitle>
              <CardDescription className="text-sm">
                {collaboration.description} Icons I&apos;ve designed for it:
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ItemGroup className="grid gap-2 sm:grid-cols-2">
                {collaboration.contributions.map(
                  ({ label, icon: Icon, href }) => (
                    <li key={label} className="grid">
                      <Item
                        variant="outline"
                        className="rounded-lg"
                        render={<a href={href} {...external} />}
                      >
                        <ItemMedia className="size-12 rounded-md border bg-muted/50">
                          <Icon
                            aria-hidden="true"
                            className="size-7 group-hover/item:text-primary"
                          />
                        </ItemMedia>
                        <ItemContent className="min-w-0">
                          <ItemTitle className="font-mono">{label}</ItemTitle>
                          <ItemDescription>lucide.dev</ItemDescription>
                        </ItemContent>
                      </Item>
                    </li>
                  )
                )}
              </ItemGroup>
            </CardContent>
            <CardFooter>
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={<Link to="/icons" />}
              >
                More icons
              </Button>
            </CardFooter>
          </Card>
        ))}
      </TerminalSection>
    </main>
  )
}
