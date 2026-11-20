import { useLayoutEffect, useRef } from "react"
import { Link, useRouterState } from "@tanstack/react-router"
import { CommandMenu } from "@/components/command-menu"
import { Logo } from "@/components/logo"
import { ThemeToggle } from "@/components/theme-toggle"

const navItems = [
  { to: "/projects", label: "Projects" },
  { to: "/resume", label: "Resume" },
  { to: "/blog", label: "Blog" },
  { to: "/stats", label: "Stats" },
] as const

/**
 * Moves the nav's shared underline to the current page's link, and keeps it
 * there as the links change size. It's placed once without a transition, then
 * marked ready so later moves slide (see .nav-indicator in styles.css).
 */
function useNavIndicator() {
  const nav = useRef<HTMLElement>(null)
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })

  useLayoutEffect(() => {
    const element = nav.current
    if (!element) return
    const place = () => {
      const active = element.querySelector<HTMLElement>("a[data-status=active]")
      // With no current page it shrinks where it was, rather than vanishing
      element.style.setProperty("--indicator-scale", active ? "1" : "0")
      if (active) {
        element.style.setProperty("--indicator-left", `${active.offsetLeft}px`)
        element.style.setProperty(
          "--indicator-width",
          `${active.offsetWidth}px`
        )
      }
      if (!element.dataset.indicator) {
        element.dataset.indicator = "placed"
        // Applied in a later frame, so the first placement doesn't animate
        requestAnimationFrame(() => {
          element.dataset.indicator = "ready"
        })
      }
    }
    place()
    // Fonts loading, the gap widening at md and the window resizing all move
    // the links, which sit at the nav's end
    const observer = new ResizeObserver(place)
    observer.observe(element)
    for (const link of element.querySelectorAll("a")) observer.observe(link)
    return () => observer.disconnect()
    // pathname isn't read, but the current link changes with it
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- see above
  }, [pathname])

  return nav
}

export function SiteHeader() {
  const nav = useNavIndicator()
  return (
    // Sticks to the top; --header-height keeps section links clear of it
    <header className="site-header sticky top-0 z-30 border-b bg-background/85 backdrop-blur-md print:hidden">
      <div className="mx-auto grid h-16 max-w-page grid-cols-[auto_1fr_auto] items-center gap-4 px-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 font-mono text-sm font-medium"
        >
          <Logo />
          {/* Just the logo on small screens; the name still labels the link */}
          <span className="max-md:sr-only">
            ryck<span className="text-muted-foreground">.</span>
            <span className="text-primary">dev</span>
            <span aria-hidden="true" className="wordmark-cursor" />
          </span>
        </Link>
        <nav
          ref={nav}
          aria-label="Main"
          className="relative flex items-center justify-end gap-4 text-sm md:gap-6"
        >
          {navItems.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className="relative text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-foreground"
            >
              {label}
              <span aria-hidden="true" className="nav-underline" />
            </Link>
          ))}
          <span aria-hidden="true" className="nav-indicator" />
        </nav>
        <div className="flex gap-1.5">
          <CommandMenu />
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
