import { cn } from "cn"
import type { CSSProperties, ReactNode } from "react"
import { useInView } from "@/hooks/use-in-view"

type TokenKind = "command" | "flag" | "path" | "operator" | "text"

const tokenClassNames: Record<TokenKind, string> = {
  command: "font-medium text-foreground",
  flag: "text-muted-foreground",
  path: "text-syntax-path",
  operator: "text-muted-foreground",
  text: "text-foreground",
}

/** Splits a shell command into tokens for highlighting. */
function tokenize(command: string) {
  let expectCommand = true
  return command.split(/(\s+)/).map((part) => {
    let kind: TokenKind = "text"
    if (/^\s+$/.test(part)) return { part, kind }
    if (part === "|" || part === "&&") {
      kind = "operator"
      expectCommand = true
    } else if (expectCommand) {
      kind = "command"
      expectCommand = false
    } else if (part.startsWith("-")) {
      kind = "flag"
    } else if (part.startsWith("~") || part.startsWith("/")) {
      kind = "path"
    }
    return { part, kind }
  })
}

/**
 * A section whose heading is a shell prompt. The command types itself out
 * when the section scrolls into view, then its `data-reveal` children fade in.
 */
export function TerminalSection({
  label,
  id = slug(label),
  command,
  action,
  children,
  className,
}: {
  /** Accessible heading text, such as "Projects" */
  label: string
  /** For linking to the section; defaults to the label, like "now-playing" */
  id?: string
  command: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  const [ref, inView] = useInView<HTMLElement>()

  return (
    <section
      ref={ref}
      data-state={inView ? "visible" : "waiting"}
      style={{ "--chars": command.length } as CSSProperties}
      className={cn("terminal group/terminal flex flex-col gap-4", className)}
    >
      {/* The link target is the heading, not the section, so a jump lands on
          the prompt rather than on the section's top padding */}
      <div
        id={id}
        className="flex items-baseline justify-between gap-3 print:break-after-avoid"
      >
        <h2 aria-label={label} className="flex items-center font-mono text-xs">
          <span aria-hidden="true" className="text-primary">
            ❯
          </span>
          <span aria-hidden="true" className="terminal-command ms-2">
            {tokenize(command).map(({ part, kind }, index) => (
              <span key={index} className={tokenClassNames[kind]}>
                {part}
              </span>
            ))}
          </span>
          <span aria-hidden="true" className="terminal-cursor" />
        </h2>
        {action}
      </div>
      {children}
    </section>
  )
}

/** "MagicMirror² modules" → "magicmirror-modules" */
export function slug(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

/** Stagger index for browsers without CSS `sibling-index()`. */
export function revealStyle(index: number) {
  return { "--i": index } as CSSProperties
}
