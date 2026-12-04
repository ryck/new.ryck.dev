import type { CSSProperties } from "react"
import { Flag } from "@/components/flags/flag"
import { socialColors, socialIcons } from "@/components/social-icons"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { socialLinks } from "@/content/site"

// Read once, outside render, so renders stay pure
const year = new Date().getFullYear()

export function SiteFooter() {
  return (
    <footer className="border-t print:hidden">
      <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-3 px-6 py-6 text-xs text-muted-foreground">
        <p>
          © {year} · Made with 💛 in{" "}
          <Flag
            code="gb"
            width={16}
            decorative
            // Inline, before "London"
            style={{ display: "inline-block" }}
            className="me-1 rounded-xs align-[-0.15em]"
          />
          London
        </p>
        <div className="flex flex-wrap items-center gap-1 max-md:hidden">
          {socialLinks.map((link) => {
            const { label } = link
            const href = "short" in link ? link.short : link.href
            const Icon = socialIcons[label]
            return (
              <Tooltip key={href}>
                <TooltipTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon"
                      nativeButton={false}
                      aria-label={label}
                      // Fades to the brand's colour over a faint tint of it
                      style={
                        { "--brand": socialColors[label] } as CSSProperties
                      }
                      className="duration-200 hover:bg-(--brand)/10 hover:text-(--brand) focus-visible:text-(--brand) dark:hover:bg-(--brand)/15 [&_svg]:transition-transform [&_svg]:duration-200 motion-safe:hover:[&_svg]:scale-110"
                      render={
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                        />
                      }
                    />
                  }
                >
                  <Icon />
                </TooltipTrigger>
                <TooltipContent>{label}</TooltipContent>
              </Tooltip>
            )
          })}
        </div>
      </div>
    </footer>
  )
}
