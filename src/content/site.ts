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

export const socialLinks = [
  { label: "Email", href: "mailto:info@ryck.dev" },
  { label: "GitHub", href: "https://github.com/ryck" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/ryck/" },
  { label: "X", href: "https://x.com/ryck" },
  { label: "Bluesky", href: "https://bsky.app/profile/ryck.dev" },
  { label: "Instagram", href: "https://www.instagram.com/ryck" },
  { label: "Last.fm", href: "https://www.last.fm/user/Ryck" },
  { label: "RSS", href: "/rss" },
] as const

/** Rick's profiles on other sites, leaving out email and the feed. */
export const profileUrls = socialLinks
  .map(({ href }) => href)
  .filter((href) => href.startsWith("https://"))
