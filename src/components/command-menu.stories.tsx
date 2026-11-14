import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent, within } from "storybook/test"
import { CommandMenu } from "@/components/command-menu"

const meta = {
  title: "Components/CommandMenu",
  component: CommandMenu,
} satisfies Meta<typeof CommandMenu>

export default meta
type Story = StoryObj<typeof meta>

/** The search button in the header; ⌘K opens it too. */
export const Closed: Story = {}

export const Open: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Search" })
    )
    // The dialog renders in a portal, outside the story's canvas
    const dialog = within(document.body)
    await expect(await dialog.findByRole("dialog")).toBeVisible()
  },
}

export const Searching: Story = {
  play: async (context) => {
    await Open.play?.(context)
    await userEvent.keyboard("sky")
  },
}
