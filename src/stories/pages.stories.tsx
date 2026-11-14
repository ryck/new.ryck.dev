import type { Meta, StoryObj } from "@storybook/react-vite"
import { gitHubStats, npmStats, spotifyStats } from "../../.storybook/fixtures"
import { pageStory } from "../../.storybook/router"
import { lifeStats } from "@/lib/life"
import { getBlogStats } from "@/lib/posts"
import { Route as NotFoundRoute } from "@/routes/404"
import { Route as ServerErrorRoute } from "@/routes/500"
import { Route as BlogPostRoute } from "@/routes/blog/$slug"
import { Route as BlogRoute } from "@/routes/blog/index"
import { Route as IconsRoute } from "@/routes/icons"
import { Route as HomeRoute } from "@/routes/index"
import { Route as ProjectsRoute } from "@/routes/projects"
import { Route as ResumeRoute } from "@/routes/resume"
import { Route as SnowfallRoute } from "@/routes/snowfall"
import { Route as StatsRoute } from "@/routes/stats"

// Every page of the site, rendered by its real route in the site's layout.
// Stories live outside src/routes, where the router would take them for pages

const meta = {
  title: "Pages",
  parameters: { page: true, layout: "fullscreen" },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const page = (...args: Parameters<typeof pageStory>): Story => ({
  render: pageStory(...args),
})

export const Home = page(HomeRoute, { path: "/" })

export const Projects = page(ProjectsRoute, { path: "/projects" })

export const Resume = page(ResumeRoute, { path: "/resume" })

export const Blog = page(BlogRoute, { path: "/blog/" })

/** Filters live in the URL, so a filtered list can be shared. */
export const BlogFiltered = page(BlogRoute, {
  path: "/blog/",
  url: "/blog/?lang=en",
})

export const BlogSearchWithNoResults = page(BlogRoute, {
  path: "/blog/",
  url: "/blog/?q=zzzz",
})

export const Post = page(BlogPostRoute, {
  path: "/blog/$slug",
  url: "/blog/unifi-usg-sky",
})

/** GitHub, Spotify and npm numbers come from mocks (see .storybook/mocks). */
export const Stats = page(StatsRoute, { path: "/stats" })

/** Each source can fail on its own; the rest of the page still shows. */
export const StatsWithSourcesDown = page(StatsRoute, {
  path: "/stats",
  loader: () => ({
    life: lifeStats(new Date()),
    blog: getBlogStats(),
    github: null,
    spotify: null,
    npm: null,
  }),
})

/** The same mocks, with GitHub's streaks unavailable (no token). */
export const StatsWithoutStreaks = page(StatsRoute, {
  path: "/stats",
  loader: () => ({
    life: lifeStats(new Date()),
    blog: getBlogStats(),
    github: { ...gitHubStats, contributions: null },
    spotify: { ...spotifyStats, recent: null },
    npm: npmStats,
  }),
})

export const Icons = page(IconsRoute, { path: "/icons" })

export const Snowfall = page(SnowfallRoute, { path: "/snowfall" })

export const NotFound = page(NotFoundRoute, { path: "/404" })

export const ServerError = page(ServerErrorRoute, { path: "/500" })
