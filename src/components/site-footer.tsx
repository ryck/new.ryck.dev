import { socialLinks } from "@/content/site"

// Read once, outside render, so renders stay pure
const year = new Date().getFullYear()

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-3 px-6 py-6 text-xs text-muted-foreground">
        <span>© {year} Rick</span>
        <div className="flex flex-wrap items-center gap-3.5">
          {socialLinks.map(({ label, href }) => (
            <a
              key={href}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground"
            >
              {label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  )
}
