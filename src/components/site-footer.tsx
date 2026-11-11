import { useAppHotkeys, useFormatForDisplay } from "@tanstack/react-hotkeys"
import { Kbd } from "@/components/ui/kbd"
import { socialLinks } from "@/content/site"

// Read once, outside render, so renders stay pure
const year = new Date().getFullYear()

export function SiteFooter() {
  const shortcuts = useAppHotkeys()["help.shortcuts"]
  const format = useFormatForDisplay()

  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-180 flex-wrap items-center justify-between gap-3 px-6 py-6 text-xs text-muted-foreground">
        <span>© {year} Rick González</span>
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
          {shortcuts.hotkey && (
            <span>
              Press <Kbd>{format(shortcuts.hotkey)}</Kbd> for shortcuts
            </span>
          )}
        </div>
      </div>
    </footer>
  )
}
