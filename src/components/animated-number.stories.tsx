import type { Meta, StoryObj } from "@storybook/tanstack-react"
import { AnimatedNumber } from "@/components/animated-number"

const meta = {
  title: "Components/AnimatedNumber",
  component: AnimatedNumber,
  args: { value: 1408 },
  decorators: [
    (Story) => (
      <p className="text-4xl font-semibold tabular-nums">
        <Story />
      </p>
    ),
  ],
} satisfies Meta<typeof AnimatedNumber>

export default meta
type Story = StoryObj<typeof meta>

/** Counts up from zero when it first scrolls into view. */
export const Default: Story = {}

export const Compact: Story = {
  args: { value: 15_220_000, format: { notation: "compact" } },
}

export const WithPrefix: Story = {
  args: { value: 389, prefix: "★ " },
}

/** Two digits, as the local time shows hours and minutes. */
export const Padded: Story = {
  args: { value: 7, format: { minimumIntegerDigits: 2 } },
}
