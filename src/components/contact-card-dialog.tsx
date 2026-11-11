import { useId } from "react"
import { HotkeysProvider } from "@tanstack/react-hotkeys"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

/** QR code with Rick's vCard, so people can save his contact details from their phone. */
export function ContactCardDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const scope = `contact-card-${useId()}`

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xs">
        <HotkeysProvider scope={scope} exclusive>
          <DialogHeader>
            <DialogTitle>Contact card</DialogTitle>
            <DialogDescription>
              Scan to save my contact details.
            </DialogDescription>
          </DialogHeader>
          {/* Dark modules on white so phones can read it in either theme */}
          <img
            src="/QR-vCard.svg"
            alt="QR code with Rick's contact card"
            width={400}
            height={400}
            className="mt-4 aspect-square w-full rounded-lg bg-white p-3"
          />
        </HotkeysProvider>
      </DialogContent>
    </Dialog>
  )
}
