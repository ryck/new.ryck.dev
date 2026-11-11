import { useId, useState } from "react"
import { useNavigate } from "@tanstack/react-router"
import {
  HotkeysProvider,
  useAppHotkeys,
  useFormatForDisplay,
  useHotkey,
} from "@tanstack/react-hotkeys"
import {
  ArrowUpIcon,
  ExternalLinkIcon,
  SearchIcon,
  SunMoonIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"
import { Kbd } from "@/components/ui/kbd"
import { scrollToTop } from "@/components/keyboard-shortcuts"
import { socialLinks } from "@/content/site"
import { pages } from "@/lib/pages"
import { toggleTheme } from "@/lib/theme"

export function CommandMenu() {
  const [open, setOpen] = useState(false)
  const scope = `command-menu-${useId()}`
  const navigate = useNavigate()
  const hotkeys = useAppHotkeys()
  const format = useFormatForDisplay()

  useHotkey(hotkeys["search.open"], () => setOpen(true))

  function run(action: () => void) {
    setOpen(false)
    action()
  }

  return (
    <>
      <Button
        variant="outline"
        size="lg"
        aria-label="Search"
        onClick={() => setOpen(true)}
      >
        <SearchIcon data-icon="inline-start" />
        {hotkeys["search.open"].hotkey && (
          <Kbd>{format(hotkeys["search.open"].hotkey)}</Kbd>
        )}
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Search"
        description="Jump to a page or run an action"
      >
        <HotkeysProvider scope={scope} exclusive>
          <Command>
            <CommandInput placeholder="Type a command or search…" />
            <CommandList>
              <CommandEmpty>No results found.</CommandEmpty>
              <CommandGroup heading="Pages">
                {pages.map(({ to, label, icon: Icon, hotkey }) => {
                  const shortcut = hotkeys[hotkey].hotkey
                  return (
                    <CommandItem
                      key={to}
                      onSelect={() => run(() => navigate({ to }))}
                    >
                      <Icon />
                      {label}
                      {shortcut && (
                        <CommandShortcut>{format(shortcut)}</CommandShortcut>
                      )}
                    </CommandItem>
                  )
                })}
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup heading="Actions">
                <CommandItem onSelect={() => run(toggleTheme)}>
                  <SunMoonIcon />
                  Toggle theme
                </CommandItem>
                <CommandItem onSelect={() => run(scrollToTop)}>
                  <ArrowUpIcon />
                  Scroll to top
                  {hotkeys["nav.top"].hotkey && (
                    <CommandShortcut>
                      {format(hotkeys["nav.top"].hotkey)}
                    </CommandShortcut>
                  )}
                </CommandItem>
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup heading="Elsewhere">
                {socialLinks.map(({ label, href }) => (
                  <CommandItem
                    key={href}
                    onSelect={() =>
                      run(() => window.open(href, "_blank", "noopener"))
                    }
                  >
                    <ExternalLinkIcon />
                    {label}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </HotkeysProvider>
      </CommandDialog>
    </>
  )
}
