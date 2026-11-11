import { Link, createFileRoute } from "@tanstack/react-router"
import { ArrowRightIcon, ArrowUpRightIcon } from "lucide-react"
import { cn } from "cn"
import type { ReactNode } from "react"
import { NowPlaying } from "@/components/now-playing"
import { TerminalSection, revealStyle } from "@/components/terminal"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item"
import { featuredProjects, latestPosts } from "@/content/site"

export const Route = createFileRoute("/")({ component: Home })

// Fixed locale and time zone so server and client render the same date
const monthYear = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})

// Hero elements fade up one after another on load
const enter =
  "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-700 motion-safe:ease-out motion-safe:fill-mode-both"

function Home() {
  return (
    <main className="mx-auto flex max-w-180 flex-col px-6 pb-24">
      <section className="flex flex-col items-start gap-5 pt-24 pb-16">
        <Badge variant="outline" className={enter}>
          <span aria-hidden="true" className="relative flex size-1.5">
            <span className="absolute size-full rounded-full bg-primary opacity-50 motion-safe:animate-ping motion-safe:[animation-duration:2.5s] motion-safe:[animation-iteration-count:3]" />
            <span className="relative size-1.5 rounded-full bg-primary" />
          </span>
          London, UK
        </Badge>
        <h1
          className={cn(
            enter,
            "text-5xl font-semibold tracking-tight [animation-delay:80ms]"
          )}
        >
          Hola, I&apos;m Rick.
        </h1>
        <p
          className={cn(
            enter,
            "max-w-xl text-lg text-muted-foreground [animation-delay:160ms]"
          )}
        >
          Senior Software Engineer / Manager. I have a passion for building
          high-quality web applications and exploring new technologies.
        </p>
        <div
          className={cn(
            enter,
            "flex flex-wrap gap-2 pt-2 [animation-delay:240ms]"
          )}
        >
          <Link to="/blog" className={buttonVariants({ size: "lg" })}>
            Blog
          </Link>
          <Link
            to="/resume"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            Resume
          </Link>
        </div>
      </section>

      <TerminalSection
        label="Projects"
        command="ls ~/projects"
        className="py-8"
        action={<MoreLink to="/projects">All projects</MoreLink>}
      >
        <ItemGroup className="gap-0 rounded-xl border">
          {featuredProjects.map((project, index) => (
            <div key={project.url} data-reveal style={revealStyle(index)}>
              {index > 0 && <ItemSeparator className="my-0" />}
              <Item
                className={cn(
                  "rounded-none px-5 py-4",
                  // Match the box's corners (minus its 1px border) so the hover background stays inside
                  index === 0 && "rounded-t-[calc(var(--radius-xl)-1px)]",
                  index === featuredProjects.length - 1 &&
                    "rounded-b-[calc(var(--radius-xl)-1px)]"
                )}
                render={
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
              >
                <ItemContent>
                  <ItemTitle className="text-sm">
                    {project.name}
                    <ArrowUpRightIcon className="size-3.5 text-muted-foreground group-hover/item:text-primary motion-safe:transition-transform motion-safe:group-hover/item:translate-x-0.5 motion-safe:group-hover/item:-translate-y-0.5" />
                  </ItemTitle>
                  <ItemDescription className="text-sm">
                    {project.description}
                  </ItemDescription>
                </ItemContent>
                <ItemActions>
                  {project.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </ItemActions>
              </Item>
            </div>
          ))}
        </ItemGroup>
      </TerminalSection>

      <TerminalSection
        label="Writing"
        command="ls -t ~/writing | head -3"
        className="py-8"
        action={<MoreLink to="/blog">All posts</MoreLink>}
      >
        <ItemGroup className="gap-0">
          {latestPosts.map((post, index) => (
            <div key={post.slug} data-reveal style={revealStyle(index)}>
              {index > 0 && <ItemSeparator className="my-0" />}
              <Item
                className="px-0 py-3.5 [a]:hover:bg-transparent"
                render={<Link to="/blog/$slug" params={{ slug: post.slug }} />}
              >
                <ItemContent>
                  <ItemTitle className="text-sm font-normal motion-safe:transition-transform motion-safe:group-hover/item:translate-x-1">
                    {post.title}
                  </ItemTitle>
                </ItemContent>
                <ItemActions>
                  <time
                    dateTime={post.publishedAt}
                    className="font-mono text-xs text-muted-foreground"
                  >
                    {monthYear.format(new Date(post.publishedAt))}
                  </time>
                </ItemActions>
              </Item>
            </div>
          ))}
        </ItemGroup>
      </TerminalSection>

      <NowPlaying />
    </main>
  )
}

function MoreLink({
  to,
  children,
}: {
  to: "/projects" | "/blog"
  children: ReactNode
}) {
  return (
    <Link
      to={to}
      className="group/more flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
    >
      {children}
      <ArrowRightIcon className="size-3.5 motion-safe:transition-transform motion-safe:group-hover/more:translate-x-0.5" />
    </Link>
  )
}
