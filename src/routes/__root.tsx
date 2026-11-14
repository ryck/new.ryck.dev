import {
  HeadContent,
  ScriptOnce,
  Scripts,
  createRootRoute,
} from "@tanstack/react-router"
import type { AnyRouteMatch } from "@tanstack/react-router"
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools"
import { TanStackDevtools } from "@tanstack/react-devtools"
import { createIsomorphicFn } from "@tanstack/react-start"
import { Analytics } from "@vercel/analytics/react"
import { SpeedInsights } from "@vercel/speed-insights/react"
import { getRequestHeader } from "@tanstack/react-start/server"
import { detectPlatform } from "@tanstack/react-hotkeys"
import { useEffect } from "react"

import appCss from "../styles.css?url"
import { NotFound } from "@/components/404"
import { ServerError } from "@/components/500"
import { KeyboardShortcutsProvider } from "@/components/keyboard-shortcuts"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { TooltipProvider } from "@/components/ui/tooltip"
import { profileUrls, site } from "@/content/site"
import { themeScript } from "@/lib/theme"
import { ogImageMeta } from "@/lib/og"
import { registerServiceWorker } from "@/lib/service-worker"
import { siteJsonLd } from "@/lib/structured-data"

// Detect the platform from the request on the server so shortcut labels match after hydration
const getPlatform = createIsomorphicFn()
  .server(() => detectPlatform(getRequestHeader("user-agent")))
  .client(() => detectPlatform(navigator.userAgent))

/**
 * The title for pages that don't set their own, including the error pages.
 * A page that isn't found is marked on the root match, whose status stays
 * "success"; a page that throws has its own match's status set to "error".
 */
function titleFor(matches: Array<AnyRouteMatch>) {
  // oxlint-disable-next-line no-underscore-dangle -- the router's only not-found flag
  if (matches.some((match) => match._notFound)) {
    return `Page not found - ${site.brand}`
  }
  if (matches.some((match) => match.status === "error")) {
    return `Something went wrong - ${site.brand}`
  }
  return site.brand
}

export const Route = createRootRoute({
  loader: () => ({ platform: getPlatform() }),
  head: ({ matches }) => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      { title: titleFor(matches) },
      { name: "description", content: site.description },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: site.locale },
      { property: "og:site_name", content: site.brand },
      { property: "og:title", content: site.name },
      { property: "og:description", content: site.description },
      { property: "og:url", content: site.url },
      { name: "twitter:card", content: "summary_large_image" },
      ...ogImageMeta({ description: "Senior Software Engineer" }),
      { name: "twitter:creator", content: site.twitter },
      siteJsonLd(),
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
      { rel: "icon", href: "/favicons/favicon.svg", type: "image/svg+xml" },
      {
        rel: "icon",
        href: "/favicons/favicon-96x96.png",
        type: "image/png",
        sizes: "96x96",
      },
      { rel: "apple-touch-icon", href: "/favicons/apple-touch-icon.png" },
      { rel: "manifest", href: "/site.webmanifest" },
      { rel: "author", type: "text/plain", href: "/humans.txt" },
      {
        rel: "alternate",
        type: "application/rss+xml",
        title: site.name,
        href: "/rss",
      },
      // rel="me" says these profiles are Rick's too, so sites such as Mastodon
      // can verify ryck.dev when a profile links back to it
      ...profileUrls.map((href) => ({ rel: "me", href })),
    ],
  }),
  notFoundComponent: NotFound,
  errorComponent: ServerError,
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  const { platform } = Route.useLoaderData()
  useEffect(registerServiceWorker, [])

  return (
    // The theme script sets the "dark" class before React hydrates
    <html lang="en" suppressHydrationWarning>
      <head>
        <ScriptOnce>{themeScript}</ScriptOnce>
        <HeadContent />
        {/* Browser UI colour for each theme; written here because head() keeps one meta per name */}
        <meta
          name="theme-color"
          content="#ffffff"
          media="(prefers-color-scheme: light)"
        />
        <meta
          name="theme-color"
          content="#0a0a0a"
          media="(prefers-color-scheme: dark)"
        />
      </head>
      <body>
        <KeyboardShortcutsProvider platform={platform}>
          <TooltipProvider>
            <div className="flex min-h-svh flex-col text-sm">
              <SiteHeader />
              <div className="flex-1">{children}</div>
              <SiteFooter />
            </div>
          </TooltipProvider>
        </KeyboardShortcutsProvider>
        <TanStackDevtools
          config={{
            position: "bottom-right",
          }}
          plugins={[
            {
              name: "Tanstack Router",
              render: <TanStackRouterDevtoolsPanel />,
            },
          ]}
        />
        <Analytics />
        <SpeedInsights />
        <Scripts />
      </body>
    </html>
  )
}
