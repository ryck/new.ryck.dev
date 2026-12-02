import { createHash, timingSafeEqual } from "node:crypto"
import { createFileRoute } from "@tanstack/react-router"
import { parseFlights } from "@/lib/flights"
import {
  clearFlightsCache,
  getFlights,
  saveFlights,
  tagFlightsResponse,
} from "@/lib/flights-store"

/**
 * Takes flight totals from `pnpm flights:push`, which POSTs them here with the
 * bearer token. Anyone can GET them: they're what /stats already shows.
 */
export const Route = createFileRoute("/api/flights")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const denied = checkToken(request)
        if (denied) return denied

        let body: unknown
        try {
          body = JSON.parse(await request.text())
        } catch {
          return new Response("Expected a JSON body", { status: 400 })
        }

        const flights = parseFlights(body)
        if (!flights) {
          return new Response("Expected flight totals", { status: 400 })
        }
        await saveFlights({ ...flights, updatedAt: new Date().toISOString() })
        await clearFlightsCache()
        return new Response(null, { status: 204 })
      },
      GET: async () => {
        // Cached like the page and cleared on each push, so requests don't
        // each read from Blob, whose free tier caps reads
        await tagFlightsResponse()
        const headers = {
          "Cache-Control":
            "public, s-maxage=3600, stale-while-revalidate=86400",
          "Access-Control-Allow-Origin": "*",
        }
        const flights = await getFlights()
        // Nothing pushed yet: an empty response rather than a JSON null
        if (!flights) return new Response(null, { status: 204, headers })
        return Response.json(flights, { headers })
      },
    },
  },
})

// Hashed first so both sides have the same length, as timingSafeEqual needs
const digest = (value: string) => createHash("sha256").update(value).digest()

/** A response to send back when the bearer token is missing or wrong. */
function checkToken(request: Request) {
  const token = process.env.FLIGHTS_WEBHOOK_TOKEN
  if (!token) {
    console.warn("Flights: missing FLIGHTS_WEBHOOK_TOKEN")
    return new Response("Not configured", { status: 503 })
  }
  const header = request.headers.get("authorization") ?? ""
  if (!timingSafeEqual(digest(header), digest(`Bearer ${token}`))) {
    return new Response("Unauthorized", { status: 401 })
  }
  return null
}
