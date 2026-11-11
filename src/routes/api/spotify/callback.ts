import { readFile, writeFile } from "node:fs/promises"
import { createFileRoute } from "@tanstack/react-router"

/**
 * Dev-only helper for getting a Spotify refresh token. Open this URL to
 * authorize the app; Spotify sends you back here, the code is exchanged for a
 * refresh token, and the token is saved to `.env.local`. The redirect URI to
 * register in the Spotify dashboard is this URL, exactly as you open it.
 */
export const Route = createFileRoute("/api/spotify/callback")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        if (!import.meta.env.DEV) {
          return new Response("Not found", { status: 404 })
        }

        const url = new URL(request.url)
        const redirectUri = `${url.origin}${url.pathname}`
        const { SPOTIFY_CLIENT_ID: clientId, SPOTIFY_CLIENT_SECRET: secret } =
          process.env
        if (!clientId || !secret) {
          return page(
            "Missing credentials",
            "Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env.local, then restart the dev server."
          )
        }

        const error = url.searchParams.get("error")
        if (error) {
          return page(
            "Spotify said no",
            [...url.searchParams]
              .map(([key, value]) => `${key}: ${value}`)
              .join(" · ")
          )
        }

        const code = url.searchParams.get("code")
        if (!code) {
          const authorize = new URL("https://accounts.spotify.com/authorize")
          authorize.search = new URLSearchParams({
            client_id: clientId,
            response_type: "code",
            redirect_uri: redirectUri,
            // Now playing on the homepage; top and recent tracks on /stats
            scope:
              "user-read-currently-playing user-top-read user-read-recently-played",
          }).toString()
          return Response.redirect(authorize.toString(), 302)
        }

        const response = await fetch("https://accounts.spotify.com/api/token", {
          method: "POST",
          headers: {
            Authorization: `Basic ${btoa(`${clientId}:${secret}`)}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            grant_type: "authorization_code",
            code,
            redirect_uri: redirectUri,
          }),
        })
        const data = (await response.json()) as {
          refresh_token?: string
          error?: string
          error_description?: string
        }
        if (!response.ok || !data.refresh_token) {
          return page(
            "Token exchange failed",
            `${data.error ?? response.status}: ${data.error_description ?? ""}`
          )
        }

        await saveRefreshToken(data.refresh_token)
        // Takes effect now, without restarting the dev server
        process.env.SPOTIFY_REFRESH_TOKEN = data.refresh_token

        return page(
          "Spotify connected",
          "Saved SPOTIFY_REFRESH_TOKEN to .env.local. Add the same value to Vercel's environment variables:",
          data.refresh_token
        )
      },
    },
  },
})

async function saveRefreshToken(token: string) {
  const path = ".env.local"
  const line = `SPOTIFY_REFRESH_TOKEN=${token}`
  const current = await readFile(path, "utf8").catch(() => "")
  const next = /^SPOTIFY_REFRESH_TOKEN=.*$/m.test(current)
    ? current.replace(/^SPOTIFY_REFRESH_TOKEN=.*$/m, line)
    : `${current.trimEnd()}\n${line}\n`
  await writeFile(path, next)
}

function escape(text: string) {
  return text.replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`)
}

function page(title: string, message: string, code?: string) {
  return new Response(
    `<!doctype html><meta charset="utf-8"><title>${escape(title)}</title>
<body style="font-family: system-ui, sans-serif; max-width: 40rem; margin: 4rem auto; padding: 0 1rem; line-height: 1.6">
<h1 style="font-size: 1.5rem">${escape(title)}</h1>
<p>${escape(message)}</p>
${code ? `<pre style="white-space: pre-wrap; word-break: break-all; padding: 1rem; border: 1px solid #ccc; border-radius: 8px">${escape(code)}</pre>` : ""}
<p><a href="/">Back to the site</a></p>`,
    { headers: { "Content-Type": "text/html; charset=utf-8" } }
  )
}
