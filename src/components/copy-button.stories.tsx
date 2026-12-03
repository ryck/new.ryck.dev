import type { Meta, StoryObj } from "@storybook/tanstack-react"
import { expect, userEvent, within } from "storybook/test"
import { mockClipboard } from "../../.storybook/helpers"
import { CopyButton } from "@/components/copy-button"

const meta = {
  title: "Components/CopyButton",
  component: CopyButton,
  args: { value: "info@ryck.dev", label: "Copy email address" },
} satisfies Meta<typeof CopyButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** After a click, the icon draws a tick and screen readers hear "Copied". */
export const Copied: Story = {
  beforeEach: mockClipboard,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole("button", { name: "Copy email address" })
    await userEvent.click(button)
    await expect(button).toHaveAttribute("data-copied")
    await expect(canvas.getByText("Copied")).toBeInTheDocument()
  },
}
