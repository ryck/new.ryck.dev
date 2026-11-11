import { createFileRoute } from "@tanstack/react-router"
import { Resvg } from "@resvg/resvg-js"
import satori from "satori"
import interRegular from "@fontsource/inter/files/inter-latin-400-normal.woff?inline"
import interSemiBold from "@fontsource/inter/files/inter-latin-600-normal.woff?inline"
import monoMedium from "@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff?inline"
import { site } from "@/content/site"

// Satori needs raw font bytes (and can't read woff2); Vite inlines these as data URLs
const fontData = (dataUrl: string) =>
  Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64")

const fonts = [
  { name: "Inter", data: fontData(interRegular), weight: 400, style: "normal" },
  {
    name: "Inter",
    data: fontData(interSemiBold),
    weight: 600,
    style: "normal",
  },
  {
    name: "JetBrains Mono",
    data: fontData(monoMedium),
    weight: 500,
    style: "normal",
  },
] as const

// Site colours (dark theme): background, foreground, muted, accent (yellow-600)
const colors = {
  background: "#0a0a0a",
  foreground: "#fafafa",
  muted: "#a1a1a1",
  border: "#262626",
  accent: "#d08700",
}

const clamp = (value: string | null, max: number) =>
  value ? value.trim().slice(0, max) : undefined

function Card({
  title,
  description,
  meta,
}: {
  title: string
  description?: string
  meta?: string
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        // Padding counts inside the 1200×630 frame, not on top of it
        boxSizing: "border-box",
        width: 1200,
        height: 630,
        padding: 72,
        background: colors.background,
        color: colors.foreground,
        fontFamily: "Inter",
        borderTop: `8px solid ${colors.accent}`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        {/* The site's logo mark */}
        <svg width="56" height="56" viewBox="0 0 480 480" fill="none">
          <path
            d="M14 10H466V462H14V10Z"
            stroke={colors.foreground}
            strokeWidth="20"
          />
          <path
            d="M105 386V86H255"
            stroke={colors.foreground}
            strokeWidth="60"
          />
          <path
            d="M375 86V386H225"
            stroke={colors.foreground}
            strokeWidth="60"
          />
        </svg>
        <div
          style={{
            display: "flex",
            fontFamily: "JetBrains Mono",
            fontSize: 36,
          }}
        >
          <span>ryck</span>
          <span style={{ color: colors.muted }}>.</span>
          <span style={{ color: colors.accent }}>dev</span>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 24,
          // Satori only wraps text inside a box with a known width
          width: "100%",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: title.length > 60 ? 56 : 72,
            fontWeight: 600,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
          }}
        >
          {title}
        </div>
        {description && (
          <div
            style={{
              display: "flex",
              fontSize: 30,
              lineHeight: 1.4,
              color: colors.muted,
            }}
          >
            {description}
          </div>
        )}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          fontFamily: "JetBrains Mono",
          fontSize: 26,
          color: colors.muted,
        }}
      >
        {/* Left empty without meta, so the title keeps its place */}
        {meta && <span style={{ color: colors.accent }}>&gt;</span>}
        {meta && <span>{meta}</span>}
      </div>
    </div>
  )
}

/**
 * Share image for link previews: /og?title=&description=&meta=
 * Inputs are capped so a crafted URL can't make a huge or broken image.
 */
export const Route = createFileRoute("/og")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const params = new URL(request.url).searchParams
        const title = clamp(params.get("title"), 120) ?? site.name
        const description = clamp(params.get("description"), 200)
        const meta = clamp(params.get("meta"), 80)

        const svg = await satori(
          <Card title={title} description={description} meta={meta} />,
          { width: 1200, height: 630, fonts: [...fonts] }
        )
        const png = new Resvg(svg).render().asPng()

        return new Response(new Uint8Array(png), {
          headers: {
            "Content-Type": "image/png",
            "Cache-Control": "public, immutable, max-age=31536000",
          },
        })
      },
    },
  },
})
