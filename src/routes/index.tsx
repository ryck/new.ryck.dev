import { Link, createFileRoute } from "@tanstack/react-router"
import { ArrowRightIcon, ArrowUpRightIcon } from "lucide-react"
import { cn } from "cn"
import { useState } from "react"
import type { ReactNode } from "react"
import { motion } from "motion/react"
import { TextSwap } from "@/components/text-swap"
import { Flag } from "@/components/flags/flag"
import { NowPlaying } from "@/components/now-playing"
import { PostList } from "@/components/post-list"
import { TerminalSection, revealStyle } from "@/components/terminal"
import { TypingHeadline } from "@/components/typing-headline"
import { Badge } from "@/components/ui/badge"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { featuredProjects } from "@/content/projects"
import { getPosts } from "@/lib/posts"

export const Route = createFileRoute("/")({ component: Home })

const latestPosts = getPosts()
  .filter((post) => post.lang === "en")
  .slice(0, 3)

// Hero elements fade up one after another on load. The fade starts at half
// opacity, not zero: Chrome doesn't count invisible text as painted, which held
// back the page's Largest Contentful Paint
const enter =
  "motion-safe:animate-in motion-safe:fade-in-50 motion-safe:slide-in-from-bottom-1 motion-safe:duration-300 motion-safe:ease-out motion-safe:fill-mode-both"

// "Hello" in a few languages, typed in turn in the hero, once round and back
// to Hola. Hola is also the only one shown when motion is reduced. Each has a
// country's flag, by its code, or an emoji where there's no country
const greetings = (
  [
    ["Hola", "es", "es", "Spanish"],
    ["Hello", "en-GB", "gb", "English"],
    ["Bonjour", "fr", "fr", "French"],
    ["Ciao", "it", "it", "Italian"],
    ["Olá", "pt", "pt", "Portuguese"],
    ["Hallo", "de", "de", "German"],
    ["Hej", "sv", "se", "Swedish"],
    ["Γεια σου", "el", "gr", "Greek"],
    ["Merhaba", "tr", "tr", "Turkish"],
    ["こんにちは", "ja", "jp", "Japanese"],
    // And a few from fiction, with an emoji where there's no flag
    ["nuqneH", "tlh", "🖖", "Klingon"],
    ["Mae govannen", "sjn", "🧝", "Sindarin"],
    ["Kaltxì", undefined, "💙", "Na'vi"],
  ] satisfies Array<[string, string | undefined, string, string]>
).map(([text, lang, flag, language]) => ({
  text,
  lang,
  hint: (
    <>
      {/^[a-z]{2}$/.test(flag) ? (
        <Flag code={flag} width={16} decorative className="rounded-xs" />
      ) : (
        <span aria-hidden="true">{flag}</span>
      )}
      {language}
    </>
  ),
}))

// The titles that swap in turn under the greeting. The first two always lead,
// and the rest are shuffled on each visit (see useTitles)
const titles = [
  "Senior Frontend Engineer",
  "Senior Software Manager",
  "Team Lead",
  "Senior Software Engineer",
  // "UX Designer",
  // "Frontend Enthusiast",
  "Open Source Enthusiast",
  // "Tech Blogger",
  "Open Source Contributor",
  // "Interaction Designer",
  "Geek",
  // "Accessibility Consultant",
  // "Design Systems Builder",
  // "Icon Designer",
  // "Lucide Contributor",
  // "Open Source Maintainer",
  // "Drupal Developer",
  // "PHP Developer",
  // "WordPress Plugin Author",
  // "Firefox Extension Developer",
  "Blogger since 2004",
  // "Apple Fan",
  "Londoner since 2010",
  "Father of two",
]

/** Fisher–Yates: a shuffled copy, each order equally likely. */
function shuffle<T>(items: ReadonlyArray<T>) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/**
 * The titles in this visit's order, shuffled once. Only the first is rendered
 * on the server, and it never moves, so the server and browser still match.
 */
function useTitles() {
  const [order] = useState(() => [
    ...titles.slice(0, 2),
    ...shuffle(titles.slice(2)),
  ])
  return order
}

function Home() {
  // Hovering the hero stops the typing, so the word can be read and hovered
  const [paused, setPaused] = useState(false)
  const shuffledTitles = useTitles()

  return (
    <main className="mx-auto flex max-w-page flex-col px-6 pb-20">
      <section
        className="flex flex-col items-start gap-5 pt-16 pb-10"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
      >
        {/* Labelled, so screen readers hear the whole greeting, not a half-typed word */}
        <h1
          aria-label="Hola, I'm Rick."
          className={cn(enter, "text-5xl font-semibold tracking-tight")}
        >
          <TypingHeadline
            words={greetings}
            paused={paused}
            holdMs={7000}
            loop={false}
          />
          , I&apos;m Rick.
        </h1>
        <p
          className={cn(
            enter,
            "-mt-3 text-xl font-medium tracking-tight [animation-delay:20ms]"
          )}
        >
          {/* Read once, as a list, instead of a word that keeps changing */}
          <span className="sr-only">{titles.join(", ")}</span>
          <span aria-hidden="true">
            <TextSwap as={motion.span} interval={2.5} play={!paused}>
              {shuffledTitles}
            </TextSwap>
          </span>
        </p>
        <p
          className={cn(
            enter,
            "max-w-xl text-lg text-muted-foreground [animation-delay:40ms]"
          )}
        >
          I care about the code I write, and I want to be proud of it: fast,
          accessible, and right in the small details.
        </p>
      </section>

      <TerminalSection
        label="Projects"
        command="ls ~/projects"
        className="py-8"
        action={<MoreLink to="/projects">All projects</MoreLink>}
      >
        <div className="flex flex-col gap-4">
          {featuredProjects.map((project, index) => (
            <Item
              key={project.url}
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
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/title inline-flex items-center gap-1 hover:text-primary"
                  >
                    {project.name}
                    <ArrowUpRightIcon className="size-4 text-muted-foreground group-hover/title:text-primary motion-safe:transition-transform motion-safe:group-hover/title:translate-x-0.5 motion-safe:group-hover/title:-translate-y-0.5" />
                  </a>
                </ItemTitle>
                <ItemDescription className="line-clamp-none text-sm">
                  {project.description}
                </ItemDescription>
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
        label="Writing"
        command="ls -t ~/writing | head -3"
        className="py-8"
        action={<MoreLink to="/blog">All posts</MoreLink>}
      >
        <PostList posts={latestPosts} />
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
