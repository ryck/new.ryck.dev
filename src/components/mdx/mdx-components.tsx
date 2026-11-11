import { useRef, useState } from "react"
import { CheckIcon, CopyIcon, StarIcon } from "lucide-react"
import { cn } from "cn"
import type { MDXComponents } from "mdx/types"
import type { ComponentProps } from "react"
import { Button } from "@/components/ui/button"

/*
 * Typeset (the `typeset` class on the post body) styles the plain elements.
 * These only cover what it leaves out: link behaviour, code block chrome,
 * scrolling tables, images, embeds and the components older posts use.
 */

function Anchor({ href = "", children, ...props }: ComponentProps<"a">) {
  const external = /^https?:\/\//.test(href)
  return (
    <a
      href={href}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
      {...props}
    >
      {children}
    </a>
  )
}

function CodeBlock({ className, ...props }: ComponentProps<"pre">) {
  const ref = useRef<HTMLPreElement>(null)
  const [copied, setCopied] = useState(false)
  const language = (props as { "data-language"?: string })["data-language"]

  async function copy() {
    await navigator.clipboard.writeText(ref.current?.textContent ?? "")
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="group/code relative mt-(--typeset-flow)">
      {language && language !== "text" && (
        <span className="pointer-events-none absolute top-2.5 left-4 font-mono text-[0.6875rem] text-muted-foreground uppercase">
          {language}
        </span>
      )}
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={copied ? "Copied" : "Copy code"}
        onClick={copy}
        className="absolute top-1.5 right-1.5 opacity-0 group-hover/code:opacity-100 focus-visible:opacity-100"
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </Button>
      <pre
        ref={ref}
        className={cn(
          className,
          "mt-0",
          language && language !== "text" && "pt-9"
        )}
        {...props}
      />
    </div>
  )
}

function Table(props: ComponentProps<"table">) {
  return (
    <div className="typeset-scroll">
      <table {...props} />
    </div>
  )
}

function PostImage({ alt = "", className, ...props }: ComponentProps<"img">) {
  // Some old posts hotlink images that no longer exist; drop those quietly
  const [failed, setFailed] = useState(false)
  if (failed) return null
  return (
    <img
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={cn("h-auto rounded-lg", className)}
      {...props}
    />
  )
}

function Rating({ rating = 0 }: { rating?: number }) {
  return (
    <span
      data-slot="rating"
      className="mt-(--typeset-flow) flex gap-1 text-primary"
    >
      <span className="sr-only">{`${rating} of 5 stars`}</span>
      {Array.from({ length: 5 }, (_, index) => (
        <StarIcon
          key={index}
          aria-hidden="true"
          className={cn("size-5", index < rating && "fill-current")}
        />
      ))}
    </span>
  )
}

/**
 * Third-party embeds (video players, maps). Posts use `<Embed>` rather than a
 * raw `<iframe>`, because MDX only swaps in components for Markdown syntax and
 * capitalised tags.
 */
function Embed({ className, title, ...props }: ComponentProps<"iframe">) {
  return (
    <span className="mt-(--typeset-flow) block aspect-video overflow-hidden rounded-lg border">
      <iframe
        title={title ?? "Embedded content"}
        loading="lazy"
        // Players like Vimeo need their own storage (allow-same-origin). That
        // only lets a frame escape the sandbox when it shares this site's
        // origin, and these embeds are always third-party.
        // oxlint-disable-next-line react/iframe-missing-sandbox
        sandbox="allow-scripts allow-same-origin allow-popups allow-presentation"
        className={cn("size-full", className)}
        {...props}
      />
    </span>
  )
}

export const mdxComponents: MDXComponents = {
  a: Anchor,
  pre: CodeBlock,
  table: Table,
  img: PostImage,
  Embed,
  Image: PostImage,
  Rating,
}
