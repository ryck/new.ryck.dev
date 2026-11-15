import { Link } from "@tanstack/react-router"
import { CommandMenu } from "@/components/command-menu"
import { Logo } from "@/components/logo"
import { ThemeToggle } from "@/components/theme-toggle"

const navItems = [
  { to: "/projects", label: "Projects" },
  { to: "/resume", label: "Resume" },
  { to: "/blog", label: "Blog" },
  { to: "/stats", label: "Stats" },
] as const

export function SiteHeader() {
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
          aria-label="Main"
          className="flex items-center justify-end gap-4 text-sm md:gap-6"
        >
          {navItems.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className="text-muted-foreground underline-offset-6 transition-colors hover:text-foreground data-[status=active]:text-foreground data-[status=active]:underline data-[status=active]:decoration-primary data-[status=active]:decoration-2"
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex gap-1.5">
          <CommandMenu />
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
