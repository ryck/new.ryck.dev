import { createFileRoute } from "@tanstack/react-router"
import { RotateCcwIcon } from "lucide-react"
import { useId, useState, useSyncExternalStore } from "react"
import { Snowfall, supportsHtmlInCanvas } from "@/components/canvasui/Snowfall"
import { TerminalSection } from "@/components/terminal"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { site } from "@/content/site"
import { shareMeta } from "@/lib/og"

const description =
  "Snow that settles on real HTML, drawn into a canvas with HTML-in-Canvas."

export const Route = createFileRoute("/snowfall")({
  head: () => ({
    meta: [
      ...shareMeta({
        title: "Snowfall",
        description,
        meta: "ryck.dev/snowfall",
        path: "/snowfall",
      }),
      { title: `Snowfall - ${site.brand}` },
      { name: "description", content: description },
      // A test page, not part of the site
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SnowfallPage,
})

const emptySubscribe = () => () => {}

/** The component's own defaults, so Reset puts everything back. */
const defaults = {
  density: 1.2,
  speed: 1,
  wind: 10,
  stick: 0.5,
  maxDepth: 8,
  melt: 30,
  settle: true,
  brush: true,
}

function SnowfallPage() {
  const supported = useSyncExternalStore(
    emptySubscribe,
    supportsHtmlInCanvas,
    () => null
  )
  const [density, setDensity] = useState(defaults.density)
  const [speed, setSpeed] = useState(defaults.speed)
  const [wind, setWind] = useState(defaults.wind)
  const [stick, setStick] = useState(defaults.stick)
  const [maxDepth, setMaxDepth] = useState(defaults.maxDepth)
  const [melt, setMelt] = useState(defaults.melt)
  const [settle, setSettle] = useState(defaults.settle)
  const [brush, setBrush] = useState(defaults.brush)
  // Remounting the component starts the snow over
  const [run, setRun] = useState(0)

  return (
    <main className="mx-auto flex max-w-page flex-col px-6 pb-24">
      <section className="flex flex-col gap-3 pt-18 pb-4">
        <h1 className="text-4xl font-semibold tracking-tight">Snowfall</h1>
        <p className="text-base text-muted-foreground">
          The content below is real HTML drawn into a canvas, so the snow can
          read its pixels and settle on every letter. Move the pointer over a
          pile to brush it off.
        </p>
      </section>

      <TerminalSection
        label="Demo"
        command="./snowfall"
        className="pt-8"
        action={
          supported === null ? null : (
            <Badge variant={supported ? "default" : "secondary"}>
              {supported ? "HTML-in-Canvas" : "Fallback"}
            </Badge>
          )
        }
      >
        {supported === false && (
          <p className="text-muted-foreground">
            This browser can&apos;t draw HTML into a canvas, so the snow falls
            past the content. Try Chrome 157 or later.
          </p>
        )}
        <Snowfall
          key={run}
          density={density}
          speed={speed}
          wind={wind}
          stick={stick}
          maxDepth={maxDepth}
          melt={melt}
          settle={settle}
          brush={brush}
          className="overflow-hidden rounded-xl border bg-card [--snowfall-color:oklch(0.7_0.04_250)] dark:[--snowfall-color:white]"
        >
          <div className="flex flex-col gap-6 px-8 pt-28 pb-10 sm:px-10">
            <h2
              contentEditable="plaintext-only"
              suppressContentEditableWarning
              spellCheck={false}
              aria-label="Let it snow. Click to write your own words."
              className="w-fit text-6xl font-semibold tracking-tight outline-none focus-visible:underline focus-visible:decoration-primary sm:text-8xl"
            >
              Let it snow
            </h2>
            <p className="max-w-prose text-muted-foreground">
              Click the heading and type: the snow re-reads the pixels as the
              letters change.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Button nativeButton={false} render={<a href="/blog" />}>
                Read the blog
              </Button>
              <Button
                variant="outline"
                nativeButton={false}
                render={<a href="/icons" />}
              >
                See the icons
              </Button>
            </div>
          </div>
        </Snowfall>
      </TerminalSection>

      <TerminalSection
        label="Settings"
        command="snowfall --help"
        className="pt-14"
      >
        <Card>
          <CardHeader>
            <CardTitle>Options</CardTitle>
            <CardDescription>
              Changes apply straight away. Reset restores the defaults and
              clears the settled snow.
            </CardDescription>
            <CardAction>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setDensity(defaults.density)
                  setSpeed(defaults.speed)
                  setWind(defaults.wind)
                  setStick(defaults.stick)
                  setMaxDepth(defaults.maxDepth)
                  setMelt(defaults.melt)
                  setSettle(defaults.settle)
                  setBrush(defaults.brush)
                  setRun((count) => count + 1)
                }}
              >
                <RotateCcwIcon data-icon="inline-start" />
                Reset
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            <SliderField
              label="Density"
              value={density}
              onChange={setDensity}
              min={0.2}
              max={5}
              step={0.1}
              format={(value) => `${value.toFixed(1)} / 100px²`}
            />
            <SliderField
              label="Speed"
              value={speed}
              onChange={setSpeed}
              min={0.25}
              max={3}
              step={0.05}
              format={(value) => `${value.toFixed(2)}×`}
            />
            <SliderField
              label="Wind"
              value={wind}
              onChange={setWind}
              min={-60}
              max={60}
              step={1}
              format={(value) => `${value} px/s`}
            />
            <SliderField
              label="Stickiness"
              value={stick}
              onChange={setStick}
              min={0.05}
              max={1}
              step={0.05}
              format={(value) => `${Math.round(value * 100)}%`}
            />
            <SliderField
              label="Pile depth"
              value={maxDepth}
              onChange={setMaxDepth}
              min={2}
              max={30}
              step={2}
              format={(value) => `${value} px`}
            />
            <SliderField
              label="Melt after"
              value={melt}
              onChange={setMelt}
              min={0}
              max={120}
              step={5}
              format={(value) => (value === 0 ? "Never" : `${value} s`)}
            />
            <div className="flex flex-col gap-4">
              <SwitchField
                label="Settle"
                checked={settle}
                onChange={setSettle}
              />
              <SwitchField
                label="Brush with the pointer"
                checked={brush}
                onChange={setBrush}
              />
            </div>
          </CardContent>
        </Card>
      </TerminalSection>
    </main>
  )
}

function SliderField({
  label,
  value,
  onChange,
  min,
  max,
  step,
  format,
}: {
  label: string
  value: number
  onChange: (value: number) => void
  min: number
  max: number
  step: number
  format: (value: number) => string
}) {
  const id = useId()
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <Label id={id}>{label}</Label>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          {format(value)}
        </span>
      </div>
      <Slider
        aria-labelledby={id}
        value={[value]}
        onValueChange={(next) => onChange(Array.isArray(next) ? next[0] : next)}
        min={min}
        max={max}
        step={step}
      />
    </div>
  )
}

function SwitchField({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  const id = useId()
  return (
    <div className="flex items-center gap-3">
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
      <Label htmlFor={id}>{label}</Label>
    </div>
  )
}
