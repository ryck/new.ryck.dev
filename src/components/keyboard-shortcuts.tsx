import { createContext, use, useEffect, useId, useState } from "react"
import { useNavigate } from "@tanstack/react-router"
import {
  HotkeysProvider,
  useAppHotkeyList,
  useAppHotkeys,
  useCustomHotkeys,
  useFormatForDisplay,
  useHotkey,
  useHotkeyRecorder,
} from "@tanstack/react-hotkeys"
import type {
  AppHotkeyListItem,
  CustomHotkeys,
  HotkeyPlatform,
  RecorderRejection,
  RegisteredAppHotkeys,
} from "@tanstack/react-hotkeys"
import type { ReactNode } from "react"
import { appHotkeys } from "@/lib/app-hotkeys"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Kbd } from "@/components/ui/kbd"

const STORAGE_KEY = "hotkeys"

type ShortcutsContextValue = { openShortcuts: () => void }

const ShortcutsContext = createContext<ShortcutsContextValue | null>(null)

export function useKeyboardShortcuts() {
  const context = use(ShortcutsContext)
  if (!context) {
    throw new Error(
      "useKeyboardShortcuts must be used within KeyboardShortcutsProvider"
    )
  }
  return context
}

export function KeyboardShortcutsProvider({
  platform,
  children,
}: {
  platform: HotkeyPlatform
  children: ReactNode
}) {
  // undefined until loaded, so the server render and first client render match
  const [customHotkeys, setCustomHotkeys] = useState<CustomHotkeys>()
  const [open, setOpen] = useState(false)

  // Reading storage must wait until after hydration, so this sets state in an effect on purpose
  useEffect(() => {
    try {
      // oxlint-disable-next-line react/set-state-in-effect
      setCustomHotkeys(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}"))
    } catch {
      setCustomHotkeys({})
    }
  }, [])

  return (
    <HotkeysProvider
      appHotkeys={appHotkeys}
      customHotkeys={customHotkeys}
      onCustomHotkeysChange={(custom) => {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(custom))
        } catch {
          // Storage is unavailable; keep the bindings for this session only
        }
      }}
      defaultOptions={{ platform }}
    >
      <ShortcutsContext value={{ openShortcuts: () => setOpen(true) }}>
        <GlobalHotkeys onOpenShortcuts={() => setOpen(true)} />
        {children}
        <ShortcutsDialog open={open} onOpenChange={setOpen} />
      </ShortcutsContext>
    </HotkeysProvider>
  )
}

function GlobalHotkeys({ onOpenShortcuts }: { onOpenShortcuts: () => void }) {
  const navigate = useNavigate()
  const hotkeys = useAppHotkeys()

  useHotkey(hotkeys["help.shortcuts"], onOpenShortcuts)
  useHotkey(hotkeys["nav.home"], () => navigate({ to: "/" }))
  useHotkey(hotkeys["nav.top"], () =>
    window.scrollTo({ top: 0, behavior: "smooth" })
  )

  return null
}

function ShortcutsDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const scope = `shortcuts-${useId()}`
  const [recordingId, setRecordingId] = useState<string | null>(null)

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen, details) => {
        // Escape cancels the recorder; don't let it close the dialog too
        if (details.reason === "escape-key" && recordingId) {
          details.cancel()
          return
        }
        onOpenChange(nextOpen)
      }}
    >
      <DialogContent className="sm:max-w-md">
        <HotkeysProvider scope={scope} exclusive>
          <ShortcutsDialogBody
            onClose={() => onOpenChange(false)}
            onRecordingChange={setRecordingId}
          />
        </HotkeysProvider>
      </DialogContent>
    </Dialog>
  )
}

function ShortcutsDialogBody({
  onClose,
  onRecordingChange,
}: {
  onClose: () => void
  onRecordingChange: (id: string | null) => void
}) {
  const hotkeys = useAppHotkeys()
  const items = useAppHotkeyList()
  const { resetCustomHotkeys } = useCustomHotkeys()

  // Registered inside the exclusive scope, so it still fires while the page's hotkeys are suspended
  useHotkey(hotkeys["help.shortcuts"], onClose)

  const groups = new Map<string, typeof items>()
  for (const item of items) {
    const group = item.appHotkey.meta?.group ?? "Other"
    groups.set(group, [...(groups.get(group) ?? []), item])
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Keyboard shortcuts</DialogTitle>
        <DialogDescription>
          Click a shortcut to change it. Press Enter to save, Esc to cancel, or
          Backspace to unassign.
        </DialogDescription>
      </DialogHeader>
      <div className="flex flex-col gap-4">
        {[...groups].map(([group, groupItems]) => (
          <section key={group} className="flex flex-col gap-1">
            <h3 className="text-muted-foreground">{group}</h3>
            <ul className="flex flex-col">
              {groupItems.map((item) => (
                <ShortcutRow
                  key={item.appHotkey.id}
                  item={item}
                  onRecordingChange={onRecordingChange}
                />
              ))}
            </ul>
          </section>
        ))}
      </div>
      <div className="flex justify-end">
        <Button variant="ghost" size="sm" onClick={resetCustomHotkeys}>
          Reset all
        </Button>
      </div>
    </>
  )
}

function ShortcutRow({
  item,
  onRecordingChange,
}: {
  item: AppHotkeyListItem<RegisteredAppHotkeys[keyof RegisteredAppHotkeys]>
  onRecordingChange: (id: string | null) => void
}) {
  const { appHotkey, isCustom, registrations } = item
  const id = appHotkey.id
  const format = useFormatForDisplay()
  const { findConflicts, setCustomHotkey, resetCustomHotkey } =
    useCustomHotkeys()
  const [error, setError] = useState<string | null>(null)

  const recorder = useHotkeyRecorder({
    maxSteps: Infinity,
    // Live registrations outside the app hotkeys, minus this action's own
    detectConflicts: { excludeIds: registrations.map((r) => r.id) },
    // App hotkeys, including ones whose components aren't mounted
    validate: (hotkey) => {
      const [conflict] = findConflicts(id, hotkey)
      return conflict ? `Used by ${conflict.meta?.name ?? conflict.id}` : true
    },
    onReject: (rejection) => setError(rejectionMessage(rejection)),
    onRecord: (hotkey) => {
      setError(null)
      setCustomHotkey(id, hotkey)
    },
    onClear: () => {
      setError(null)
      setCustomHotkey(id, null)
    },
  })

  useEffect(() => {
    onRecordingChange(recorder.isRecording ? id : null)
  }, [recorder.isRecording, id, onRecordingChange])

  let label: ReactNode = "Unassigned"
  if (recorder.isRecording) {
    label =
      recorder.steps.length > 0
        ? recorder.steps.map((step) => format(step)).join(" ")
        : "Press keys…"
  } else if (appHotkey.hotkey) {
    label = format(appHotkey.hotkey)
  }

  return (
    <li className="flex flex-col gap-0.5 py-1">
      <div className="flex items-center justify-between gap-2">
        <span>{appHotkey.meta?.name ?? id}</span>
        <div className="flex items-center gap-1">
          {isCustom && !recorder.isRecording && (
            <Button
              variant="ghost"
              size="xs"
              onClick={() => resetCustomHotkey(id)}
            >
              Reset
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            aria-label={`Change shortcut for ${appHotkey.meta?.name ?? id}`}
            onClick={() => {
              setError(null)
              recorder.startRecording()
            }}
          >
            <Kbd className="bg-transparent">{label}</Kbd>
          </Button>
        </div>
      </div>
      {error && (
        <p role="alert" className="text-end text-destructive">
          {error}
        </p>
      )}
    </li>
  )
}

function rejectionMessage(rejection: RecorderRejection) {
  switch (rejection.reason) {
    case "validation":
      return rejection.message ?? "That shortcut isn't allowed"
    case "conflict":
      return "That shortcut is already in use"
    case "alt-graph":
      return "AltGr characters can't be used"
    case "whitespace":
      return "Whitespace keys can't be used"
    case "missing-code":
      return "That key can't be recorded"
  }
}
