import { Link } from "@tanstack/react-router"
import { cn } from "cn"
import { CommandMenu } from "@/components/command-menu"
import { Logo } from "@/components/logo"
import { ThemeToggle } from "@/components/theme-toggle"
import { buttonVariants } from "@/components/ui/button"

const navItems = [
  { to: "/projects", label: "Projects" },
  { to: "/resume", label: "Resume" },
  { to: "/blog", label: "Blog" },
  { to: "/stats", label: "Stats" },
] as const

export function SiteHeader() {
  return (
    <header className="site-header border-b">
      <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-3 px-6 py-4">
        <Link
          to="/"
          className="flex items-center gap-2.5 font-mono text-sm font-medium"
        >
          <Logo />
          <span>
            ryck<span className="text-muted-foreground">.</span>
            <span className="text-primary">dev</span>
            <span aria-hidden="true" className="wordmark-cursor" />
          </span>
        </Link>
        <nav aria-label="Main" className="flex flex-wrap items-center gap-1">
          {navItems.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className={cn(
                buttonVariants({ variant: "ghost", size: "lg" }),
                "text-muted-foreground data-[status=active]:bg-muted data-[status=active]:text-foreground"
              )}
            >
              {label}
            </Link>
          ))}
          <div className="ms-2 flex gap-1.5">
            <CommandMenu />
            <ThemeToggle />
          </div>
        </nav>
      </div>
    </header>
  )
}
