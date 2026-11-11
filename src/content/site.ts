export const site = {
  url: "https://ryck.dev",
  name: "Ricardo Gonzalez",
  siteName: "Ricardo Gonzalez's website",
  description:
    "Senior Software Engineer / Manager living in London, UK. I have a passion for building high-quality web applications and exploring new technologies.",
  locale: "en_GB",
  twitter: "@ryck",
}

export const socialLinks = [
  { label: "Email", href: "mailto:info@ryck.dev" },
  { label: "GitHub", href: "https://github.com/ryck" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/ryck/" },
  { label: "Bluesky", href: "https://bsky.app/profile/ryck.dev" },
  { label: "Instagram", href: "https://www.instagram.com/ryck" },
  { label: "RSS", href: "/rss" },
]

export type Project = {
  name: string
  description: string
  url: string
  tags: Array<string>
}

export const featuredProjects: Array<Project> = [
  {
    name: "ScrobbleX",
    description:
      "Self-hosted app that enables Plex scrobbling (and rating) integration with Trakt via webhooks.",
    url: "https://github.com/ryck/scrobblex",
    tags: ["Plex", "Trakt"],
  },
  {
    name: "React Vite Modern Tooling Template",
    description:
      "React + Vite template with TypeScript, Vitest, React Testing Library and more.",
    url: "https://github.com/ryck/react-vite-modern-tooling-template",
    tags: ["React", "Vite"],
  },
  {
    name: "MagicMirror² modules",
    description:
      "Seven modules: air quality, TfL arrivals, UK trains, sensors and more.",
    url: "https://github.com/ryck?tab=repositories&q=MMM-",
    tags: ["Node"],
  },
]
