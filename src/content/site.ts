export const site = {
  url: "https://ryck.dev",
  name: "Ricardo Gonzalez",
  /** Site name in share previews */
  brand: "ryck.dev",
  description:
    "Senior Software Engineer / Manager living in London, UK. I have a passion for building high-quality web applications and exploring new technologies.",
  locale: "en_GB",
  /** Where Rick lives, for his local time */
  timeZone: "Europe/London",
  twitter: "@ryck",
}

/** `short` is the ryck.dev redirect people click; `href` is the real profile. */
export const socialLinks = [
  { label: "Email", href: "mailto:info@ryck.dev" },
  {
    label: "GitHub",
    href: "https://github.com/ryck",
    short: "https://github.ryck.dev",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/ryck/",
    short: "https://linkedin.ryck.dev",
  },
  { label: "X", href: "https://x.com/ryck", short: "https://x.ryck.dev" },
  {
    label: "Bluesky",
    href: "https://bsky.app/profile/ryck.dev",
    short: "https://bsky.ryck.dev",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/ryck",
    short: "https://instagram.ryck.dev",
  },
  {
    label: "Last.fm",
    href: "https://www.last.fm/user/Ryck",
    short: "https://lastfm.ryck.dev",
  },
  { label: "RSS", href: "/rss" },
] as const

/** Rick's profiles on other sites, leaving out email and the feed. */
export const profileUrls = socialLinks
  .map(({ href }) => href)
  .filter((href) => href.startsWith("https://"))
