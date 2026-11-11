import { defineAppHotkeys } from "@tanstack/react-hotkeys"

export const appHotkeys = defineAppHotkeys({
  "search.open": {
    hotkey: "Mod+K",
    meta: { name: "Search", group: "General" },
  },
  "help.shortcuts": {
    // Physical key: "/" needs Shift or sits elsewhere on many non-US layouts
    hotkey: "Mod+[Slash]",
    meta: { name: "Keyboard shortcuts", group: "General" },
  },
  "nav.home": {
    hotkey: ["G", "H"],
    meta: { name: "Go home", group: "Navigation" },
  },
  "nav.top": {
    hotkey: ["G", "G"],
    meta: { name: "Scroll to top", group: "Navigation" },
  },
})

declare module "@tanstack/react-hotkeys" {
  interface Register {
    appHotkeys: typeof appHotkeys
  }
}
