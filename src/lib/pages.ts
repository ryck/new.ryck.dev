import {
  BriefcaseIcon,
  ChartColumnIcon,
  FolderIcon,
  HouseIcon,
  NotebookPenIcon,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import type { AppHotkeyId } from "@tanstack/react-hotkeys"

/** Top-level pages, with the shortcut that jumps to each one. */
export const pages = [
  { to: "/", label: "Home", icon: HouseIcon, hotkey: "nav.home" },
  {
    to: "/projects",
    label: "Projects",
    icon: FolderIcon,
    hotkey: "nav.projects",
  },
  { to: "/resume", label: "Resume", icon: BriefcaseIcon, hotkey: "nav.resume" },
  { to: "/blog", label: "Blog", icon: NotebookPenIcon, hotkey: "nav.blog" },
  { to: "/stats", label: "Stats", icon: ChartColumnIcon, hotkey: "nav.stats" },
] as const satisfies ReadonlyArray<{
  to: string
  label: string
  icon: LucideIcon
  hotkey: AppHotkeyId
}>
