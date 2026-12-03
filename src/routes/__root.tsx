import {
  HeadContent,
  ScriptOnce,
  Scripts,
  createRootRoute,
} from "@tanstack/react-router"
import type { AnyRouteMatch } from "@tanstack/react-router"
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools"
import { TanStackDevtools } from "@tanstack/react-devtools"
import { HotkeysDevtoolsPanel } from "@tanstack/react-hotkeys-devtools"
import { ReactQueryDevtoolsPanel } from "@tanstack/react-query-devtools"
import { Analytics } from "@vercel/analytics/react"
import { useEffect } from "react"

import appCss from "../styles.css?url"
import { NotFound } from "@/components/404"
import { ServerError } from "@/components/500"
import { KeyboardShortcutsProvider } from "@/components/keyboard-shortcuts"
import { NavigationProgress } from "@/components/navigation-progress"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { Toaster } from "@/components/ui/toast"
import { TooltipProvider } from "@/components/ui/tooltip"
import { profileUrls, site } from "@/content/site"
import { motionScript } from "@/lib/motion"
import { themeScript } from "@/lib/theme"
import { ogImageMeta } from "@/lib/og"
import { registerServiceWorker } from "@/lib/service-worker"
import { siteJsonLd } from "@/lib/structured-data"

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
      { rel: "icon", href: "/favicon.ico", sizes: "16x16 32x32 48x48" },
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
  useEffect(registerServiceWorker, [])

  return (
    // The theme script sets the "dark" class before React hydrates
    <html lang="en" suppressHydrationWarning>
      <head>
        <ScriptOnce>{`${themeScript};${motionScript}`}</ScriptOnce>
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
        <KeyboardShortcutsProvider>
          <TooltipProvider>
            <Toaster>
              <NavigationProgress />
              <div className="flex min-h-svh flex-col text-sm">
                {/* First stop for the keyboard, shown only once focused */}
                <Button
                  nativeButton={false}
                  render={<a href="#content" />}
                  // Above the window until focused; not sr-only, which strips its padding
                  className="fixed start-4 top-3 z-50 -translate-y-16 focus:translate-y-0 print:hidden"
                >
                  Skip to content
                </Button>
                <SiteHeader />
                {/* Focusable, so the skip link moves focus here, not just the view */}
                <div id="content" tabIndex={-1} className="flex-1 outline-none">
                  {children}
                </div>
                <SiteFooter />
              </div>
            </Toaster>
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
            {
              name: "Tanstack Query",
              render: <ReactQueryDevtoolsPanel />,
            },
            {
              name: "Tanstack Hotkeys",
              render: <HotkeysDevtoolsPanel />,
            },
          ]}
        />
        <Analytics />
        <Scripts />
      </body>
    </html>
  )
}
