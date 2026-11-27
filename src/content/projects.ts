import {
  CalendarArrowLeftIcon,
  CalendarArrowRightIcon,
  EqualApproximatelyNotIcon,
  TombstoneIcon,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

export type ProjectLink = { label: string; href: string }

export type Project = {
  name: string
  description: string
  /** Where the project's name links to: its site, or the repo when there's none */
  url: string
  /** Square logo, hotlinked from the project's repo on GitHub */
  logo: string
  links: Array<ProjectLink>
  tags: Array<string>
}

export const featuredProjects: Array<Project> = [
  {
    name: "rtk-query-devtools",
    description:
      "A TanStack DevTools plugin for RTK Query: inspect cache entries, mutations, tags and requests in real time.",
    url: "https://rtk-query-devtools.ryck.dev/",
    logo: "https://raw.githubusercontent.com/ryck/rtk-query-devtools/HEAD/apps/web/public/favicon.svg",
    links: [
      {
        label: "Playground",
        href: "https://rtk-query-devtools.ryck.dev/playground",
      },
      {
        label: "npm",
        href: "https://www.npmjs.com/package/rtk-query-devtools",
      },
      { label: "GitHub", href: "https://github.com/ryck/rtk-query-devtools" },
    ],
    tags: ["TanStack DevTools", "RTK Query", "TypeScript"],
  },
  {
    name: "shadcn-family-tree",
    description: "A generation-layered family tree built from shadcn cards.",
    url: "https://shadcn-family-tree.ryck.dev/",
    logo: "https://raw.githubusercontent.com/ryck/shadcn-family-tree/HEAD/apps/web/public/favicon.svg",
    links: [
      {
        label: "Playground",
        href: "https://shadcn-family-tree.ryck.dev/playground",
      },
      { label: "GitHub", href: "https://github.com/ryck/shadcn-family-tree" },
    ],
    tags: ["shadcn/ui", "Registry", "TypeScript"],
  },
  {
    name: "dotfiles",
    description:
      "My macOS dotfiles: Zsh with Starship, mise for runtimes, and modern CLI tools like eza, bat, zoxide, atuin and much more...",
    url: "https://github.com/ryck/dotfiles",
    logo: "https://raw.githubusercontent.com/ryck/dotfiles/HEAD/assets/logo.svg",
    links: [{ label: "GitHub", href: "https://github.com/ryck/dotfiles" }],
    tags: ["zsh", "Terminal", "Shell"],
  },
]

export const magicMirrorModules: Array<{ name: string; description: string }> =
  [
    { name: "MMM-AQI", description: "Air Quality Index (AQI)" },
    {
      name: "MMM-DHT-Sensor",
      description: "Data from DHT11, DHT22 and AM2302 sensors",
    },
    {
      name: "MMM-Year-Progress",
      description: "Progress of the current year and month",
    },
    { name: "MMM-TFL-Arrivals", description: "Transport for London arrivals" },
    {
      name: "MMM-Humanize-Duration",
      description: "Intervals in human-readable units",
    },
    { name: "MMM-UK-Realtime-Trains", description: "UK Realtime Trains" },
    { name: "MMM-AdGuard-Home", description: "AdGuard Home stats" },
    { name: "MMM-HumanAPI", description: "Data from HumanAPI" },
  ]

export const moduleUrl = (name: string) => `https://github.com/ryck/${name}`

export type Collaboration = {
  name: string
  description: string
  url: string
  /** What Rick contributed */
  contributions: Array<{ label: string; icon: LucideIcon; href: string }>
}

export const collaborations: Array<Collaboration> = [
  {
    name: "Lucide",
    description:
      "Beautiful & consistent open-source icon toolkit made by the community.",
    url: "https://lucide.dev",
    contributions: [
      {
        label: "calendar-arrow-left",
        icon: CalendarArrowLeftIcon,
        href: "https://lucide.dev/icons/calendar-arrow-left",
      },
      {
        label: "calendar-arrow-right",
        icon: CalendarArrowRightIcon,
        href: "https://lucide.dev/icons/calendar-arrow-right",
      },
      {
        label: "tombstone",
        icon: TombstoneIcon,
        href: "https://lucide.dev/icons/tombstone",
      },
      {
        label: "equal-approximately-not",
        icon: EqualApproximatelyNotIcon,
        href: "https://lucide.dev/icons/equal-approximately-not",
      },
    ],
  },
]
