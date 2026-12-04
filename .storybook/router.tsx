import { useEffect, useState } from "react"
import type { ReactNode } from "react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { Outlet } from "@tanstack/react-router"
import type { AnyRoute, ErrorComponentProps } from "@tanstack/react-router"
import type { TanStackParameters } from "@storybook/tanstack-react"
import { NotFound } from "../src/components/404"
import { ServerError } from "../src/components/500"
import { KeyboardShortcutsProvider } from "../src/components/keyboard-shortcuts"
import { SiteFooter } from "../src/components/site-footer"
import { SiteHeader } from "../src/components/site-header"
import { TooltipProvider } from "../src/components/ui/tooltip"

// Storybook's TanStack framework renders every story inside a router. Its
// decorators wrap the router from outside, so anything that needs the router
// (shortcuts navigate, the header has links) goes in its root route instead,
// through `routeOverrides.__root__`

/** The providers the app wraps every page in (see src/routes/__root.tsx and src/router.tsx). */
export function AppProviders({ children }: { children: ReactNode }) {
  // One per story, so a story's mocked data never shows up in the next one
  const [queryClient] = useState(() => new QueryClient())
  return (
    <QueryClientProvider client={queryClient}>
      <KeyboardShortcutsProvider platform="mac">
        <TooltipProvider>{children}</TooltipProvider>
      </KeyboardShortcutsProvider>
    </QueryClientProvider>
  )
}

/** The root route for a component story: just the app's providers. */
function StoryRoot() {
  return (
    <AppProviders>
      <Outlet />
    </AppProviders>
  )
}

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

/**
 * The error behind the last 500 page a page story showed. A page that fails
 * still renders, so preview.tsx checks this to fail the story's test instead.
 */
export const pageError: { current?: unknown } = {}

/** The site's 500 page, noting the error it shows (see pageError). */
function RecordedServerError(props: ErrorComponentProps) {
  useEffect(() => {
    pageError.current = props.error
  }, [props.error])
  return <ServerError {...props} />
}

// The overrides are keyed by route ID, and the root's ID isn't one of the
// site's file routes, so the types don't know it
const rootOverride = (root: Record<string, unknown>) =>
  ({ __root__: root }) as Record<string, unknown>

/** Every story's router: the app's providers around the story (see preview.tsx). */
export const storyRouter = {
  tanstack: {
    router: { routeOverrides: rootOverride({ component: StoryRoot }) },
  },
} as TanStackParameters

/** A component story rendered at `path`, for components that read the URL. */
export const atPath = (path: `/${string}`) =>
  ({ tanstack: { router: { route: { path } } } }) as TanStackParameters

/**
 * Parameters that render one of the site's routes as a full page, in the
 * site layout, with its own loader, search and params. `loader` replaces the
 * route's loader where that would call the server.
 */
export function page(
  route: AnyRoute,
  {
    loader,
    ...router
  }: {
    params?: Record<string, string>
    query?: Record<string, unknown>
    loader?: () => unknown
  } = {}
) {
  return {
    tanstack: {
      router: {
        route,
        ...router,
        routeOverrides: {
          ...rootOverride({
            component: SiteLayout,
            notFoundComponent: NotFound,
            errorComponent: RecordedServerError,
          }),
          // Keyed by the file route's ID, as `route.id` is only set once a
          // router has the route
          ...(loader && { [(route.options as { id: string }).id]: { loader } }),
        },
      },
    },
  } as TanStackParameters
}
