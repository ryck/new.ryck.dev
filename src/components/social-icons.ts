import {
  IconBrandBluesky,
  IconBrandGithub,
  IconBrandInstagram,
  IconBrandLastfm,
  IconBrandLinkedin,
  IconBrandX,
  IconMail,
  IconRss,
} from "@tabler/icons-react"
import type { Icon } from "@tabler/icons-react"
import type { socialLinks } from "@/content/site"

// Tabler, as Lucide has no brand icons. Used only for the social links
/** The icon for each link in socialLinks, by label. */
export const socialIcons: Record<(typeof socialLinks)[number]["label"], Icon> =
  {
    Email: IconMail,
    GitHub: IconBrandGithub,
    LinkedIn: IconBrandLinkedin,
    X: IconBrandX,
    Bluesky: IconBrandBluesky,
    Instagram: IconBrandInstagram,
    "Last.fm": IconBrandLastfm,
    RSS: IconRss,
  }

/** Each link's brand colour, roughly, as a CSS colour (see styles.css). */
export const socialColors: Record<
  (typeof socialLinks)[number]["label"],
  string
> = {
  Email: "var(--primary)",
  // Black on light pages and white on dark ones, like the brands themselves
  GitHub: "var(--foreground)",
  LinkedIn: "var(--brand-linkedin)",
  X: "var(--foreground)",
  Bluesky: "var(--brand-bluesky)",
  Instagram: "var(--brand-instagram)",
  "Last.fm": "var(--brand-lastfm)",
  RSS: "var(--brand-rss)",
}
