import { createHash, timingSafeEqual } from "node:crypto"
import { createFileRoute } from "@tanstack/react-router"
import { parseHealthExport } from "@/lib/health"
import {
  clearHealthCache,
  getCurrentToday,
  saveToday,
  tagHealthResponse,
} from "@/lib/health-store"

/**
 * Webhook for the Health Data Export iOS app. It POSTs JSON here on its
 * schedule with the bearer token set in the app, and only today's numbers are
 * kept. Anyone can GET them: they're what /stats already shows.
 */
export const Route = createFileRoute("/api/health")({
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

        const today = parseHealthExport(body)
        // The app's test ping has no numbers; accept it without a write
        if (today) {
          await saveToday(today)
          await clearHealthCache()
        }
        return new Response(null, { status: 204 })
      },
      GET: async () => {
        // Cached like the page and cleared on each export, so requests don't
        // each read from Blob, whose free tier caps reads
        await tagHealthResponse()
        const headers = {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=300",
          "Access-Control-Allow-Origin": "*",
        }
        const today = await getCurrentToday()
        // Nothing sent today: an empty response rather than a JSON null
        if (!today) return new Response(null, { status: 204, headers })
        return Response.json(today, { headers })
      },
    },
  },
})

// Hashed first so both sides have the same length, as timingSafeEqual needs
const digest = (value: string) => createHash("sha256").update(value).digest()

/** A response to send back when the bearer token is missing or wrong. */
function checkToken(request: Request) {
  const token = process.env.HEALTH_WEBHOOK_TOKEN
  if (!token) {
    console.warn("Health: missing HEALTH_WEBHOOK_TOKEN")
    return new Response("Not configured", { status: 503 })
  }
  const header = request.headers.get("authorization") ?? ""
  if (!timingSafeEqual(digest(header), digest(`Bearer ${token}`))) {
    return new Response("Unauthorized", { status: 401 })
  }
  return null
}
