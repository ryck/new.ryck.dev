import { useMemo, useState, useSyncExternalStore } from "react"
import type { ExpressionSpecification } from "maplibre-gl"
import { Flag } from "@/components/flags/flag"
import {
  Map,
  MapArc,
  MapControls,
  MapMarker,
  MapPopup,
  MarkerContent,
  useMap,
} from "@/components/ui/map"
import type { MapArcDatum } from "@/components/ui/map"
import { ROUTE_TYPES } from "@/lib/flights"
import type { Flights, RouteType } from "@/lib/flights"

type Airport = Flights["airportLocations"][number]

// `from` and `to` become coordinates, so the airports move to `ends`
type Route = MapArcDatum & {
  ends: [Airport, Airport]
  count: number
  type: RouteType
}

// A colour per type in each theme, Tailwind's 600 and 400 shades, all apart
// from the site's amber. MapLibre can't read CSS variables
const COLORS: Record<RouteType, { light: string; dark: string }> = {
  domestic: { light: "#059669", dark: "#34d399" },
  international: { light: "#4f46e5", dark: "#818cf8" },
  longHaul: { light: "#0284c7", dark: "#38bdf8" },
}

const LABELS: Record<RouteType, string> = {
  domestic: "Domestic",
  international: "International",
  longHaul: "Long haul",
}

// The site's theme is the "dark" class on <html>, or its absence. mapcn
// only sees a "light" class as light, and would stay dark after a switch
function subscribeToDark(callback: () => void) {
  const observer = new MutationObserver(callback)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  })
  return () => observer.disconnect()
}
const siteTheme = (): "light" | "dark" =>
  document.documentElement.classList.contains("dark") ? "dark" : "light"

const flightsLabel = (count: number) =>
  `${count} ${count === 1 ? "flight" : "flights"}`

/** Every route flown, as arcs between the airports, thicker when flown more. */
export function FlightMap({
  routes,
  airports,
}: {
  routes: Flights["routes"]
  airports: Flights["airportLocations"]
}) {
  const arcs = useMemo(() => {
    const byCode = new globalThis.Map(
      airports.map((airport) => [airport.iata, airport])
    )
    return routes.flatMap(({ from, to, count, type }): Route[] => {
      const a = byCode.get(from)
      const b = byCode.get(to)
      return a && b
        ? [
            {
              id: `${from}-${to}`,
              ends: [a, b],
              count,
              type,
              from: [a.longitude, a.latitude],
              to: [b.longitude, b.latitude],
            },
          ]
        : []
    })
  }, [routes, airports])

  // Frame every airport, with room for the arcs' curves
  const bounds = useMemo(() => {
    const longitudes = airports.map(({ longitude }) => longitude)
    const latitudes = airports.map(({ latitude }) => latitude)
    return [
      [Math.min(...longitudes), Math.min(...latitudes)],
      [Math.max(...longitudes), Math.max(...latitudes)],
    ] as [[number, number], [number, number]]
  }, [airports])

  const theme = useSyncExternalStore(
    subscribeToDark,
    siteTheme,
    () => "dark" as const
  )

  return (
    <Map
      theme={theme}
      bounds={bounds}
      // More on the right, clear of the zoom buttons
      fitBoundsOptions={{
        padding: { top: 40, bottom: 40, left: 40, right: 72 },
      }}
      // Scrolling the page shouldn't zoom the map
      cooperativeGestures
      // Credited below instead, smaller than MapLibre's box
      attributionControl={false}
    >
      <Arcs routes={arcs} max={arcs[0]?.count ?? 1} />
      {airports.map((airport) => (
        <MapMarker
          key={airport.iata}
          longitude={airport.longitude}
          latitude={airport.latitude}
        >
          <MarkerContent>
            <div className="size-2 rounded-full bg-foreground/80 ring-2 ring-background" />
          </MarkerContent>
        </MapMarker>
      ))}
      <MapControls position="top-right" />
      <Legend
        types={ROUTE_TYPES.filter((type) =>
          arcs.some((arc) => arc.type === type)
        )}
      />
      <p className="absolute right-2 bottom-1.5 text-[10px] text-muted-foreground">
        ©{" "}
        <a
          href="https://www.openstreetmap.org/copyright"
          className="hover:text-foreground"
        >
          OpenStreetMap
        </a>{" "}
        ·{" "}
        <a
          href="https://carto.com/attributions"
          className="hover:text-foreground"
        >
          CARTO
        </a>
      </p>
    </Map>
  )
}

/** Which colour is which type, for the types on the map. */
function Legend({ types }: { types: RouteType[] }) {
  const { resolvedTheme } = useMap()
  return (
    <ul className="absolute bottom-2 left-2 flex items-center gap-3 rounded-full border bg-background/80 px-3 py-1 text-[11px] shadow-sm backdrop-blur">
      {types.map((type) => (
        <li key={type} className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="h-0.5 w-3 rounded-full"
            style={{ background: COLORS[type][resolvedTheme] }}
          />
          {LABELS[type]}
        </li>
      ))}
    </ul>
  )
}

type Hovered = { route: Route; longitude: number; latitude: number }

function Arcs({ routes, max }: { routes: Route[]; max: number }) {
  const { resolvedTheme } = useMap()
  const [hovered, setHovered] = useState<Hovered | null>(null)

  // 1.5px for a route flown once, up to 5px for the most flown
  const width: ExpressionSpecification = [
    "interpolate",
    ["linear"],
    ["get", "count"],
    1,
    1.5,
    Math.max(max, 2),
    5,
  ]

  const color: ExpressionSpecification = [
    "match",
    ["get", "type"],
    "domestic",
    COLORS.domestic[resolvedTheme],
    "longHaul",
    COLORS.longHaul[resolvedTheme],
    COLORS.international[resolvedTheme],
  ]

  return (
    <>
      <MapArc<Route>
        data={routes}
        paint={{
          "line-color": color,
          "line-width": width,
          "line-opacity": 0.8,
        }}
        hoverPaint={{ "line-opacity": 1 }}
        onHover={(event) =>
          setHovered(
            event
              ? {
                  route: event.arc,
                  longitude: event.longitude,
                  latitude: event.latitude,
                }
              : null
          )
        }
      />
      {hovered && (
        <MapPopup
          longitude={hovered.longitude}
          latitude={hovered.latitude}
          offset={12}
          closeOnClick={false}
          className="max-w-none px-2.5 py-1.5"
        >
          <RoutePopup route={hovered.route} />
        </MapPopup>
      )}
    </>
  )
}

function RoutePopup({ route }: { route: Route }) {
  const [a, b] = route.ends
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="flex items-center gap-1.5 font-medium">
        <Flag code={a.code} width={16} alt={a.code} />
        {a.iata} ⇄ {b.iata}
        <Flag code={b.code} width={16} alt={b.code} />
      </span>
      <span className="border-l ps-2 text-muted-foreground tabular-nums">
        {flightsLabel(route.count)}
      </span>
    </div>
  )
}
