import { useState } from "react"
import type { Meta, StoryObj } from "@storybook/tanstack-react"
import { ContactCardDialog } from "@/components/contact-card-dialog"
import { ShortcutsDialog } from "@/components/shortcuts-dialog"

// The two dialogs the command menu and shortcuts open, shown open

const meta = {
  title: "Components/Dialogs",
  parameters: { layout: "fullscreen" },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** The vCard QR code, opened from ⌘K or its shortcut. */
export const ContactCard: Story = {
  render: function Render() {
    const [open, setOpen] = useState(true)
    return <ContactCardDialog open={open} onOpenChange={setOpen} />
  },
}

/** Every keyboard shortcut, grouped; opened with "?". */
export const Shortcuts: Story = {
  render: function Render() {
    const [open, setOpen] = useState(true)
    return <ShortcutsDialog open={open} onOpenChange={setOpen} />
  },
}
