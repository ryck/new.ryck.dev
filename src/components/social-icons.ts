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
