// Shows /offline.html when a page can't load for lack of a connection.
// Everything else goes straight to the network, so the site is never stale.
//
// It also replaces the old ryck.dev's worker, which lived at this same URL and
// served cached copies of the old site's pages: browsers keep a worker whose
// script has gone missing, but swap it for one that changes.

const CACHE = "offline-v1"
const OFFLINE_URL = "/offline.html"

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.add(new Request(OFFLINE_URL, { cache: "reload" })))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // Includes the old site's cache, ryck-dev-v1
      const names = await caches.keys()
      await Promise.all(
        names
          .filter((name) => name !== CACHE)
          .map((name) => caches.delete(name))
      )
      // Starts the page request while the worker boots, so pages don't wait
      await self.registration.navigationPreload?.enable()
      await self.clients.claim()
    })()
  )
})

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return

  event.respondWith(
    (async () => {
      try {
        return (await event.preloadResponse) ?? (await fetch(event.request))
      } catch {
        return (await caches.match(OFFLINE_URL)) ?? Response.error()
      }
    })()
  )
})
