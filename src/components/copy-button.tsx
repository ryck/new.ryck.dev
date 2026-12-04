import { useEffect, useState } from "react"
import { CopyIcon } from "lucide-react"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

/**
 * An icon button that copies `value`. The copy icon shrinks away as a tick
 * pops in and draws itself, then it switches back after two seconds.
 */
export function CopyButton({
  value,
  label = "Copy",
  className,
}: {
  value: string
  /** What the button copies, such as "Copy email address" */
  label?: string
  className?: string
}) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timeout = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timeout)
  }, [copied])

  return (
    <>
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={label}
              data-copied={copied || undefined}
              onClick={() =>
                navigator.clipboard
                  .writeText(value)
                  .then(() => setCopied(true))
                  .catch(() => {})
              }
              className={cn(
                "group/copy grid text-muted-foreground *:col-start-1 *:row-start-1 data-copied:text-primary",
                className
              )}
            />
          }
        >
          <CopyStateIcon />
        </TooltipTrigger>
        <TooltipContent>{copied ? "Copied" : label}</TooltipContent>
      </Tooltip>
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </>
  )
}

/**
 * The copy icon and the tick that replaces it, stacked in one grid cell. The
 * button they're in needs `group/copy`, `data-copied` while it shows the tick,
 * and a grid with its children in one cell.
 */
export function CopyStateIcon() {
  return (
    <>
      <CopyIcon className="group-data-copied/copy:scale-50 group-data-copied/copy:opacity-0 motion-safe:transition-[opacity,scale] motion-safe:duration-150" />
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="scale-50 opacity-0 group-data-copied/copy:scale-100 group-data-copied/copy:opacity-100 motion-safe:transition-[opacity,scale] motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.34,1.56,0.64,1)]"
      >
        {/* pathLength lets the tick draw in without measuring it */}
        <path
          d="M20 6 9 17l-5-5"
          pathLength={1}
          className="[stroke-dasharray:1] [stroke-dashoffset:1] group-data-copied/copy:[stroke-dashoffset:0] motion-safe:group-data-copied/copy:transition-[stroke-dashoffset] motion-safe:group-data-copied/copy:delay-100 motion-safe:group-data-copied/copy:duration-300"
        />
      </svg>
    </>
  )
}
