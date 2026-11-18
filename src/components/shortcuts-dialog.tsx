import { Fragment, useId } from "react"
import {
  HotkeysProvider,
  useAppHotkeyList,
  useFormatForDisplay,
} from "@tanstack/react-hotkeys"
import type { Hotkey } from "@tanstack/react-hotkeys"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Kbd, KbdGroup } from "@/components/ui/kbd"

/**
 * The app hotkeys that work on this page, grouped as in app-hotkeys.ts, so new
 * ones show up here on their own. Page-only ones, like the blog's, appear on
 * the pages that register them.
 */
export function ShortcutsDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const scope = `shortcuts-${useId()}`
  const format = useFormatForDisplay()
  const groups = new Map<string, ReturnType<typeof useAppHotkeyList>>()
  for (const item of useAppHotkeyList()) {
    if (!item.appHotkey.hotkey || item.status === "inactive") continue
    const group = item.appHotkey.meta?.group ?? "Other"
    groups.set(group, [...(groups.get(group) ?? []), item])
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <HotkeysProvider scope={scope} exclusive>
          <DialogHeader>
            <DialogTitle>Keyboard shortcuts</DialogTitle>
            <DialogDescription>
              Two letters in a row, like G then H, go to a page.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 flex flex-col gap-5">
            {[...groups].map(([group, items]) => (
              <section key={group} className="flex flex-col gap-2">
                <h3 className="text-xs font-medium text-muted-foreground">
                  {group}
                </h3>
                <dl className="flex flex-col gap-2">
                  {items.map(({ appHotkey }) => (
                    <div
                      key={appHotkey.id}
                      className="flex items-center justify-between gap-4"
                    >
                      <dt>{appHotkey.meta?.name}</dt>
                      <dd>
                        <KbdGroup>
                          {Array.isArray(appHotkey.hotkey) ? (
                            appHotkey.hotkey.map(
                              (key: Hotkey, index: number) => (
                                <Fragment key={index}>
                                  {index > 0 && (
                                    <span className="text-xs text-muted-foreground">
                                      then
                                    </span>
                                  )}
                                  <Kbd>{format(key)}</Kbd>
                                </Fragment>
                              )
                            )
                          ) : (
                            <Kbd>{format(appHotkey.hotkey!)}</Kbd>
                          )}
                        </KbdGroup>
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
        </HotkeysProvider>
      </DialogContent>
    </Dialog>
  )
}
