import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { createRouter as createTanStackRouter } from "@tanstack/react-router"
import { routeTree } from "./routeTree.gen"

export function getRouter() {
  // One per router, so the server never shares cached data between requests
  const queryClient = new QueryClient()

  const router = createTanStackRouter({
    routeTree,

    scrollRestoration: true,
    // Page changes jump; only in-page links scroll smoothly (see styles.css)
    scrollRestorationBehavior: "instant",
    defaultViewTransition: true,
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
    Wrap: ({ children }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  })

  return router
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
