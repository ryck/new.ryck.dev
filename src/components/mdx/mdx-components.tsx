import { Children, isValidElement, useState } from "react"
import {
  CornerLeftUpIcon,
  DownloadIcon,
  FileArchiveIcon,
  FileIcon,
  FileTextIcon,
  ImageIcon,
  PauseIcon,
  PlayIcon,
} from "lucide-react"
import { cn } from "cn"
import type { MDXComponents } from "mdx/types"
import type { ComponentProps, ReactNode } from "react"
import {
  AudioPlayer,
  AudioPlayerPlay,
  AudioPlayerSeek,
  AudioPlayerTime,
  AudioPlayerTitle,
} from "@/components/ui/audio-player"
import { Button } from "@/components/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@/components/ui/code-block"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Rating as RatingRoot, RatingItem } from "@/components/ui/rating"
import { PostVideo } from "@/components/mdx/post-video"

/*
 * Typeset (the `typeset` class on the post body) styles the plain elements.
 * These only cover what it leaves out: link behaviour, code block chrome,
 * scrolling tables, images, embeds and the components older posts use.
 */

function Anchor({ href = "", children, ...props }: ComponentProps<"a">) {
  const external = /^https?:\/\//.test(href)
  // A footnote's link back to where it was used: an icon for GFM's "↩". It
  // keeps its aria-label, and the number when a footnote is used twice.
  const backref = "data-footnote-backref" in props
  return (
    <a
      href={href}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
      {...props}
    >
      {backref
        ? Children.map(children, (child) =>
            child === "↩" ? (
              <CornerLeftUpIcon className="inline size-[1em] align-[-0.125em]" />
            ) : (
              child
            )
          )
        : children}
    </a>
  )
}

/** Plain text of a rendered tree, for the copy button. */
export function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(textOf).join("")
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return textOf(node.props.children)
  }
  return ""
}

/**
 * Fenced code. Shiki highlights it at build time (see vite.config.ts) into
 * <pre><code> with one span.line per line; this lays those lines out in
 * shadcn's CodeBlock, keeping Shiki's classes and theme variables.
 */
function PostCodeBlock({
  children,
  className,
  style,
  ...props
}: ComponentProps<"pre">) {
  const language = (props as { "data-language"?: string })["data-language"]
  const code = isValidElement<{ children?: ReactNode }>(children)
    ? children.props.children
    : children
  // Shiki separates the line spans with newline strings; the lines carry the layout here
  const lines = Children.toArray(code).filter((child) =>
    isValidElement<{ children?: ReactNode }>(child)
  )
  const copy = <CodeBlockCopyButton value={textOf(code).replace(/\n$/, "")} />

  return (
    <CodeBlock>
      {language && language !== "text" ? (
        <CodeBlockHeader>
          <CodeBlockTitle className="font-mono">{language}</CodeBlockTitle>
          <CodeBlockActions>{copy}</CodeBlockActions>
        </CodeBlockHeader>
      ) : (
        <CodeBlockActions>{copy}</CodeBlockActions>
      )}
      <CodeBlockContent className={className} style={style}>
        {lines.map((line, index) => (
          // oxlint-disable-next-line react/no-array-index-key -- lines never reorder
          <CodeBlockLine key={index}>{line.props.children}</CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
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

/**
 * A review's score out of five, for reading only. The stars are an input
 * underneath, so they're inert: no tab stop, and screen readers get the text.
 */
function Rating({ rating = 0 }: { rating?: number }) {
  return (
    <span data-slot="rating" className="mt-(--typeset-flow) block">
      <span className="sr-only">{`${rating} of 5 stars`}</span>
      <span inert>
        <RatingRoot value={rating} max={5} readOnly>
          {Array.from({ length: 5 }, (_, index) => (
            <RatingItem key={index} />
          ))}
        </RatingRoot>
      </span>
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

/** Audio clips (old posts' ringtones), replacing a long-gone WordPress player. */
function PostAudio({ src, title }: { src: string; title: string }) {
  return (
    <AudioPlayer
      src={src}
      className="mt-(--typeset-flow) flex-nowrap rounded-xl border p-3"
    >
      <AudioPlayerPlay>
        {({ playing }) => (playing ? <PauseIcon /> : <PlayIcon />)}
      </AudioPlayerPlay>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <AudioPlayerTitle>{title}</AudioPlayerTitle>
        <div className="flex items-center gap-2">
          <AudioPlayerTime />
          <AudioPlayerSeek />
          <AudioPlayerTime type="duration" />
        </div>
      </div>
      <Button
        variant="ghost"
        size="icon"
        nativeButton={false}
        render={<a href={src} download aria-label={`Download ${title}`} />}
      >
        <DownloadIcon />
      </Button>
    </AudioPlayer>
  )
}

const fileIcons = {
  jpg: ImageIcon,
  png: ImageIcon,
  pdf: FileTextIcon,
  txt: FileTextIcon,
  rar: FileArchiveIcon,
  zip: FileArchiveIcon,
}

/** A file attached to a post (covers, lyrics…), with a download button. */
function PostFile({ href, title }: { href: string; title: string }) {
  const extension = href.split(".").pop()?.toLowerCase() ?? ""
  const Icon = fileIcons[extension as keyof typeof fileIcons] ?? FileIcon
  return (
    <Item variant="outline" className="mt-(--typeset-flow) rounded-xl p-3">
      <ItemMedia variant="icon">
        <Icon />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>{title}</ItemTitle>
        <ItemDescription className="font-mono uppercase">
          {extension}
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button
          variant="ghost"
          size="icon"
          nativeButton={false}
          render={<a href={href} download aria-label={`Download ${title}`} />}
        >
          <DownloadIcon />
        </Button>
      </ItemActions>
    </Item>
  )
}

export const mdxComponents: MDXComponents = {
  a: Anchor,
  Audio: PostAudio,
  File: PostFile,
  pre: PostCodeBlock,
  // Markdown tables, as shadcn tables, which scroll sideways when too wide
  table: Table,
  thead: TableHeader,
  tbody: TableBody,
  tr: TableRow,
  th: TableHead,
  td: TableCell,
  img: PostImage,
  Embed,
  Image: PostImage,
  Rating,
  Video: PostVideo,
}
