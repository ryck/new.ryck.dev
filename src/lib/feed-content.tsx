import { isValidElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import type { MDXComponents } from "mdx/types"
import type { ComponentProps, ReactNode } from "react"
import { textOf } from "@/components/mdx/mdx-components"
import { site } from "@/content/site"
import { loadPostContent } from "@/lib/posts"

/*
 * A post's body as plain HTML for the RSS feed. Feed readers drop scripts and
 * often iframes and players, so the page's components become what any reader
 * shows: links, images, text and plain code.
 */

const paragraphLink = (href: string, text: string) => (
  <p>
    <a href={href}>{text}</a>
  </p>
)

const feedComponents: MDXComponents = {
  // The "#" link rehype-autolink-headings adds to each heading
  a: ({ className, children, ...props }: ComponentProps<"a">) =>
    className === "heading-anchor" ? null : <a {...props}>{children}</a>,
  // Shiki's spans are coloured by page CSS a feed reader doesn't have
  pre: ({ children }: ComponentProps<"pre">) => {
    const code = isValidElement<{ children?: ReactNode }>(children)
      ? children.props.children
      : children
    return (
      <pre>
        <code>{textOf(code)}</code>
      </pre>
    )
  },
  Image: ({ src, alt = "", width, height }: ComponentProps<"img">) => (
    <img src={src} alt={alt} width={width} height={height} />
  ),
  Rating: ({ rating = 0 }: { rating?: number }) => (
    <p>
      {"★".repeat(rating) + "☆".repeat(5 - rating)} ({rating}/5)
    </p>
  ),
  Video: ({
    title,
    youtube,
    vimeo,
  }: {
    title: string
    youtube?: string
    vimeo?: string
  }) =>
    paragraphLink(
      youtube
        ? `https://www.youtube.com/watch?v=${youtube}`
        : `https://vimeo.com/${vimeo}`,
      `Video: ${title}`
    ),
  Embed: ({ src = "", title = "Embedded content" }: ComponentProps<"iframe">) =>
    paragraphLink(src, title),
  Audio: ({ src, title }: { src: string; title: string }) =>
    paragraphLink(src, `Audio: ${title}`),
  File: ({ href, title }: { href: string; title: string }) =>
    paragraphLink(href, `File: ${title}`),
}

/** Site-relative links and images made absolute, as feed readers need. */
const absoluteUrls = (html: string) =>
  html.replace(/\b(href|src)="\/(?!\/)/g, `$1="${site.url}/`)

/** The post's body as HTML for a feed, or undefined if it has none. */
export async function postFeedHtml(slug: string) {
  const Content = await loadPostContent(slug)
  if (!Content) return undefined
  return absoluteUrls(
    renderToStaticMarkup(<Content components={feedComponents} />)
  )
}
