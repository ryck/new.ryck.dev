// Turns /rss into a readable page when someone opens it in a browser. Browsers
// are dropping XSLT, the usual way to style a feed, so this builds the page
// from the feed instead. Feed readers never run it: they ignore the <script>
// element the feed carries it in, as it belongs to another namespace.

const XHTML = "http://www.w3.org/1999/xhtml"
const SVG = "http://www.w3.org/2000/svg"
const ATOM = "http://www.w3.org/2005/Atom"

/** Creates an HTML element; strings among the children become text. */
function h(tag, attributes, ...children) {
  const element = document.createElementNS(XHTML, tag)
  for (const [name, value] of Object.entries(attributes ?? {})) {
    element.setAttribute(name, value)
  }
  element.append(...children.filter((node) => node != null && node !== ""))
  return element
}

/** Creates an SVG element, such as an icon or one of its shapes. */
function svg(tag, attributes, ...children) {
  const element = document.createElementNS(SVG, tag)
  for (const [name, value] of Object.entries(attributes ?? {})) {
    element.setAttribute(name, value)
  }
  element.append(...children)
  return element
}

/** A Lucide icon, as the site uses: 24px grid, 2px rounded strokes. */
const icon = (name, ...shapes) =>
  svg(
    "svg",
    {
      class: `icon icon-${name}`,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    },
    ...shapes
  )

/**
 * An icon button that copies the feed address. The copy icon gives way to a
 * check that draws itself in, then it switches back.
 */
function copyButton(value) {
  const label = "Copy feed address"
  const status = h("span", { class: "sr-only", "aria-live": "polite" })
  const button = h(
    "button",
    { type: "button", class: "copy", "aria-label": label, title: label },
    icon(
      "copy",
      svg("rect", { width: "14", height: "14", x: "8", y: "8", rx: "2" }),
      svg("path", {
        d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",
      })
    ),
    // pathLength lets the CSS draw the tick without measuring it
    icon("check", svg("path", { d: "M20 6 9 17l-5-5", pathLength: "1" }))
  )

  let timeout
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(value)
      button.dataset.copied = ""
      status.textContent = "Copied"
    } catch {
      status.textContent = "Couldn't copy"
    }
    clearTimeout(timeout)
    timeout = setTimeout(() => {
      delete button.dataset.copied
      status.textContent = ""
    }, 2000)
  })

  return [button, status]
}

/** The feed child with this name; namespaced ones like atom:link don't count. */
function child(parent, name, namespace = null) {
  return [...parent.children].find(
    (element) =>
      element.localName === name && element.namespaceURI === namespace
  )
}

const text = (parent, name) => child(parent, name)?.textContent.trim() ?? ""

const formatDay = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
})

function render() {
  const channel = child(document.documentElement, "channel")
  if (!channel) return

  const feedUrl =
    child(channel, "link", ATOM)?.getAttribute("href") ?? location.href
  const siteUrl = text(channel, "link")

  const items = [...channel.children]
    .filter((element) => element.localName === "item")
    .map((item) => ({
      title: text(item, "title"),
      link: text(item, "link"),
      summary: text(item, "description"),
      date: new Date(text(item, "pubDate")),
    }))

  // Newest first, under a heading per year
  const years = new Map()
  for (const item of items) {
    const year = item.date.getUTCFullYear()
    years.set(year, [...(years.get(year) ?? []), item])
  }

  const page = h(
    "html",
    { lang: "en" },
    h(
      "head",
      null,
      h("meta", {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      }),
      h("title", null, `${text(channel, "title")} · RSS feed`)
    ),
    h(
      "body",
      null,
      h(
        "main",
        null,
        h(
          "aside",
          { class: "notice" },
          h(
            "p",
            null,
            h("strong", null, "This is an RSS feed."),
            " Paste its address into a feed reader to get new posts as they're published. New to feeds? ",
            h("a", { href: "https://aboutfeeds.com" }, "About Feeds"),
            " explains how they work."
          ),
          ...copyButton(feedUrl)
        ),
        h(
          "header",
          null,
          // The site's terminal heading: the command types itself out
          h(
            "p",
            { class: "terminal", style: `--chars: ${"cat ~/rss".length}` },
            h("span", { class: "prompt", "aria-hidden": "true" }, "❯"),
            h(
              "span",
              { class: "command" },
              h("span", { class: "program" }, "cat"),
              " ",
              h("span", { class: "path" }, "~/rss")
            ),
            h("span", { class: "cursor", "aria-hidden": "true" })
          ),
          h("h1", null, text(channel, "title")),
          h("p", { class: "description" }, text(channel, "description")),
          h("a", { href: siteUrl, class: "site-link" }, "Visit ryck.dev →")
        ),
        ...[...years].map(([year, posts]) =>
          h(
            "section",
            null,
            h("h2", null, String(year)),
            h(
              "ol",
              null,
              ...posts.map((post) =>
                h(
                  "li",
                  null,
                  h(
                    "time",
                    { datetime: post.date.toISOString().slice(0, 10) },
                    formatDay.format(post.date)
                  ),
                  h(
                    "div",
                    null,
                    h("a", { href: post.link }, post.title),
                    post.summary && h("p", null, post.summary)
                  )
                )
              )
            )
          )
        )
      )
    )
  )

  // The feed's stylesheet still applies once the page replaces it
  document.replaceChild(page, document.documentElement)
}

// The script sits at the end of the feed, but waits for the parser to finish
// before replacing the whole document
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", render, { once: true })
} else {
  render()
}
