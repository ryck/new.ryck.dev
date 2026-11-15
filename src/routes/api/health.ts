import { createHash, timingSafeEqual } from "node:crypto"
import { createFileRoute } from "@tanstack/react-router"
import { getLastDelivery, saveDelivery } from "@/lib/health"

/**
 * Webhook for the Health Data Export iOS app. It POSTs JSON here on its
 * schedule with the bearer token set in the app; the same token reads the
 * latest delivery back with a GET.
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

        await saveDelivery({
          receivedAt: new Date().toISOString(),
          userAgent: request.headers.get("user-agent"),
          body,
        })
        return new Response(null, { status: 204 })
      },
      GET: async ({ request }) => {
        const denied = checkToken(request)
        if (denied) return denied

        return Response.json(await getLastDelivery(), {
          headers: { "Cache-Control": "no-store" },
        })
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
