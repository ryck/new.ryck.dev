export const site = {
  url: "https://ryck.dev",
  name: "Ricardo Gonzalez",
  /** Site name in share previews */
  brand: "ryck.dev",
  description:
    "Senior Frontend Engineer and Software Manager in London, UK. I care about the code I write, and I want to be proud of it: fast, accessible, and right in the small details.",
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
