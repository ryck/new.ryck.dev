import { createContext, use, useState } from "react"
import type { ComponentType, ReactNode } from "react"
import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router"
import type { AnyRoute } from "@tanstack/react-router"
import type { Decorator } from "@storybook/react-vite"
import { NotFound } from "../src/components/404"
import { ServerError } from "../src/components/500"
import { KeyboardShortcutsProvider } from "../src/components/keyboard-shortcuts"
import { SiteFooter } from "../src/components/site-footer"
import { SiteHeader } from "../src/components/site-header"
import { TooltipProvider } from "../src/components/ui/tooltip"

/** The providers the app wraps every page in (see src/routes/__root.tsx). */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <KeyboardShortcutsProvider platform="mac">
      <TooltipProvider>{children}</TooltipProvider>
    </KeyboardShortcutsProvider>
  )
}

/** What the real root route's loader returns (see src/routes/__root.tsx). */
const rootLoader = () => ({ platform: "mac" as const })

/** The page layout from src/routes/__root.tsx, without the document shell. */
function SiteLayout() {
  return (
    <AppProviders>
      <div className="flex min-h-svh flex-col text-sm">
        <SiteHeader />
        <div className="flex-1">
          <Outlet />
        </div>
        <SiteFooter />
      </div>
    </AppProviders>
  )
}

// The story being shown, passed to the router's root route through context
// so changing its args re-renders it
const StoryContext = createContext<ComponentType | null>(null)

function StoryRoot() {
  const Story = use(StoryContext)
  return (
    <AppProviders>
      {/* oxlint-disable-next-line react/static-components -- Storybook's own story component, stable across renders */}
      {Story && <Story />}
    </AppProviders>
  )
}

/**
 * Renders a component story inside a router at `parameters.path` (default
 * "/"), with the app's providers, so links, router hooks and root loader data
 * work. Page stories set up their own router, with the whole site layout,
 * through `pageStory`.
 */
export const withRouter: Decorator = function WithRouter(
  Story,
  { parameters }
) {
  const [router] = useState(() =>
    createRouter({
      routeTree: createRootRoute({ component: StoryRoot, loader: rootLoader }),
      history: createMemoryHistory({
        initialEntries: [(parameters.path as string | undefined) ?? "/"],
      }),
    })
  )
  if (parameters.page) return <Story />
  return (
    <StoryContext value={Story}>
      <RouterProvider router={router} />
    </StoryContext>
  )
}

/**
 * Renders one of the site's routes as a full page, in the site layout. The
 * story gets a copy of the route at the same path, so the page's own hooks
 * (Route.useLoaderData, Route.useSearch) find it, with `loader` in place of
 * the real one where that calls the server.
 */
export function pageStory(
  route: AnyRoute,
  {
    path,
    url = path,
    loader,
  }: { path: string; url?: string; loader?: () => unknown }
) {
  return function PageStory() {
    const [router] = useState(() => {
      const root = createRootRoute({
        component: SiteLayout,
        loader: rootLoader,
        notFoundComponent: NotFound,
        errorComponent: ServerError,
      })
      const page = createRoute({
        ...route.options,
        getParentRoute: () => root,
        path,
        loader: loader ?? route.options.loader,
      } as Parameters<typeof createRoute>[0])
      return createRouter({
        routeTree: root.addChildren([page]),
        history: createMemoryHistory({ initialEntries: [url] }),
      })
    })
    return <RouterProvider router={router} />
  }
}
