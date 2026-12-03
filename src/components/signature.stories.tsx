import type { Meta, StoryObj } from "@storybook/tanstack-react"
import { MotionConfig } from "motion/react"
import { useState } from "react"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "cn"
import { Signature } from "@/components/signature"
import { Button } from "@/components/ui/button"

const meta = {
  title: "Components/Signature",
  component: Signature,
  args: { duration: 2, delay: 0, strokeWidth: 2.4 },
  argTypes: {
    duration: { control: { type: "range", min: 0.5, max: 6, step: 0.1 } },
    delay: { control: { type: "range", min: 0, max: 2, step: 0.1 } },
    strokeWidth: { control: { type: "range", min: 1, max: 5, step: 0.1 } },
  },
  parameters: { layout: "centered" },
} satisfies Meta<typeof Signature>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

function Panel({
  label,
  dark,
  children,
}: {
  label: string
  dark?: boolean
  children: ReactNode
}) {
  return (
    // The site's dark tokens apply under .dark, so one page shows both themes
    <figure className={cn(dark && "dark")}>
      <div className="flex flex-col gap-3 rounded-xl border bg-background p-6 text-foreground">
        <figcaption className="font-mono text-xs text-muted-foreground">
          {label}
        </figcaption>
        <div className="flex min-h-40 items-center justify-center">
          {children}
        </div>
      </div>
    </figure>
  )
}

const colours = [
  { label: "foreground", className: "text-foreground" },
  { label: "primary", className: "text-primary" },
  { label: "muted-foreground", className: "text-muted-foreground" },
]

const sizes = ["w-16", "w-24", "w-40", "w-64"]

/**
 * Every theme, motion setting, colour and size at once. The controls change
 * all of them; Replay writes them out again.
 */
export const Playground: Story = {
  globals: { theme: "light" },
  parameters: { layout: "padded" },
  render: function Render(args) {
    const [run, setRun] = useState(0)
    const signature = (className = "w-40") => (
      <Signature key={run} {...args} className={className} />
    )

    return (
      <div className="mx-auto flex max-w-5xl flex-col gap-8 p-4">
        <div className="flex items-center gap-3">
          <Button onClick={() => setRun((count) => count + 1)}>Replay</Button>
          <p className="text-sm text-muted-foreground">
            Reduced motion is forced on the panels that say so, whatever the
            system setting.
          </p>
        </div>

        <section className="grid gap-4 sm:grid-cols-2">
          <Panel label="Light">{signature()}</Panel>
          <Panel label="Dark" dark>
            {signature()}
          </Panel>
          <MotionConfig reducedMotion="always">
            <Panel label="Light · reduced motion">{signature()}</Panel>
            <Panel label="Dark · reduced motion" dark>
              {signature()}
            </Panel>
          </MotionConfig>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          {[false, true].map((dark) =>
            colours.map(({ label, className }) => (
              <Panel
                key={`${label}-${dark}`}
                label={`${dark ? "Dark" : "Light"} · ${label}`}
                dark={dark}
              >
                {signature(cn("w-32", className))}
              </Panel>
            ))
          )}
        </section>

        <section className="grid gap-4">
          {[false, true].map((dark) => (
            <Panel
              key={String(dark)}
              label={`${dark ? "Dark" : "Light"} · ${sizes.join(", ")}`}
              dark={dark}
            >
              <div className="flex items-end gap-6">
                {sizes.map((size) => (
                  <span key={size}>{signature(size)}</span>
                ))}
              </div>
            </Panel>
          ))}
        </section>
      </div>
    )
  },
}

const easings = [
  { label: "linear", ease: "linear", note: "Even speed, like a plotter" },
  { label: "easeInOut", ease: "easeInOut", note: "Slow at both ends" },
  { label: "easeOut", ease: "easeOut", note: "Quick start, slows to a stop" },
  { label: "easeIn", ease: "easeIn", note: "Slow start, quick finish" },
  { label: "circInOut", ease: "circInOut", note: "A stronger in and out" },
  {
    label: "[0.35, 0, 0.65, 0.65]",
    ease: [0.35, 0, 0.65, 0.65],
    note: "Eases in, then keeps its speed to the end",
  },
  {
    label: "[0.65, 0, 0.35, 1]",
    ease: [0.65, 0, 0.35, 1],
    note: "Sharp in and out, fast through the middle",
  },
  {
    label: "[0.25, 0.1, 0.25, 1]",
    ease: [0.25, 0.1, 0.25, 1],
    note: "CSS's ease, the default: brisk, with a long settle",
  },
] satisfies Array<{
  label: string
  ease: ComponentProps<typeof Signature>["ease"]
  note: string
}>

/** The same signature with each easing, to pick one. Replay runs them together. */
export const Easing: Story = {
  args: { duration: 2.5 },
  parameters: { layout: "padded" },
  render: function Render(args) {
    const [run, setRun] = useState(0)

    return (
      <div className="mx-auto flex max-w-5xl flex-col gap-8 p-4">
        <div className="flex items-center gap-3">
          <Button onClick={() => setRun((count) => count + 1)}>Replay</Button>
          <p className="text-sm text-muted-foreground">
            Each stroke is eased on its own: the short downstroke, then the
            rest.
          </p>
        </div>
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {easings.map(({ label, ease, note }) => (
            <Panel key={label} label={`${label} · ${note}`}>
              <Signature key={run} {...args} ease={ease} className="w-32" />
            </Panel>
          ))}
        </section>
      </div>
    )
  },
}
