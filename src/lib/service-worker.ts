/**
 * Registers public/sw.js, which shows an offline page when there's no
 * connection. Production only, so dev reloads never meet a worker.
 */
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return
  navigator.serviceWorker.register("/sw.js").catch((error: unknown) => {
    console.warn("Service worker registration failed:", error)
  })
}
