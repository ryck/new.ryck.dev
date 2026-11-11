import {
  HeadContent,
  ScriptOnce,
  Scripts,
  createRootRoute,
} from "@tanstack/react-router"
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools"
import { TanStackDevtools } from "@tanstack/react-devtools"
import { createIsomorphicFn } from "@tanstack/react-start"
import { getRequestHeader } from "@tanstack/react-start/server"
import { detectPlatform } from "@tanstack/react-hotkeys"

import appCss from "../styles.css?url"
import { ComingSoon } from "@/components/coming-soon"
import { KeyboardShortcutsProvider } from "@/components/keyboard-shortcuts"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { themeScript } from "@/lib/theme"

// Detect the platform from the request on the server so shortcut labels match after hydration
const getPlatform = createIsomorphicFn()
  .server(() => detectPlatform(getRequestHeader("user-agent")))
  .client(() => detectPlatform(navigator.userAgent))

export const Route = createRootRoute({
  loader: () => ({ platform: getPlatform() }),
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        title: "Rick González",
      },
      {
        name: "description",
        content:
          "Rick González, Senior Software Engineer / Manager in London. Projects, resume and blog.",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),
  notFoundComponent: () => <ComingSoon title="Page not found" />,
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  const { platform } = Route.useLoaderData()

  return (
    // The theme script sets the "dark" class before React hydrates
    <html lang="en" suppressHydrationWarning>
      <head>
        <ScriptOnce>{themeScript}</ScriptOnce>
        <HeadContent />
      </head>
      <body>
        <KeyboardShortcutsProvider platform={platform}>
          <div className="flex min-h-svh flex-col text-sm">
            <SiteHeader />
            <div className="flex-1">{children}</div>
            <SiteFooter />
          </div>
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
        <Scripts />
      </body>
    </html>
  )
}
