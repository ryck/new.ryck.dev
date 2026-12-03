import type { Meta, StoryObj } from "@storybook/tanstack-react"
import { atPath } from "../../.storybook/router"
import { LocalTime } from "@/components/local-time"
import { Logo } from "@/components/logo"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { ThemeToggle } from "@/components/theme-toggle"

// The pieces around every page: header, footer, logo, theme button and clock

const meta = {
  title: "Components/Site",
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** The current page is underlined; this one is on the blog. */
export const Header: Story = {
  parameters: { layout: "fullscreen", ...atPath("/blog") },
  render: () => <SiteHeader />,
}

/** Social links show from medium screens up. */
export const Footer: Story = {
  parameters: { layout: "fullscreen" },
  render: () => <SiteFooter />,
}

export const LogoMark: Story = {
  render: () => <Logo className="size-16" />,
}

/** Steps through light, dark and the system setting. */
export const ThemeButton: Story = {
  render: () => <ThemeToggle />,
}

/** Rick's time in London, ticking each minute. */
export const Clock: Story = {
  render: () => <LocalTime className="text-sm" />,
}
