import type { Meta, StoryObj } from "@storybook/tanstack-react"
import { TerminalSection, revealStyle } from "@/components/terminal"
import { Badge } from "@/components/ui/badge"

const items = ["React", "TypeScript", "CSS", "Accessibility", "Design systems"]

const meta = {
  title: "Components/TerminalSection",
  component: TerminalSection,
  parameters: { layout: "padded" },
  args: {
    label: "Skills",
    command: "ls ~/skills",
    children: (
      <div className="flex flex-wrap gap-1.5">
        {items.map((item, index) => (
          <Badge
            key={item}
            variant="secondary"
            data-reveal
            style={revealStyle(index)}
          >
            {item}
          </Badge>
        ))}
      </div>
    ),
  },
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-page">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TerminalSection>

export default meta
type Story = StoryObj<typeof meta>

/**
 * The command types itself out when the section scrolls into view, then its
 * rows fade up one by one. Reduced motion shows everything at once.
 */
export const Default: Story = {}

/** An action, such as a link, sits on the right of the heading. */
export const WithAction: Story = {
  args: {
    label: "Writing",
    command: "ls -t ~/writing | head -3",
    action: (
      <a href="/blog" className="text-xs text-muted-foreground hover:underline">
        All posts
      </a>
    ),
  },
}
