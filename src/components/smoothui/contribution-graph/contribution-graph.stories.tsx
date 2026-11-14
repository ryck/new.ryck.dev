import type { Meta, StoryObj } from "@storybook/react-vite"
import { ContributionGraph } from "@/components/smoothui/contribution-graph"
import type { ContributionData } from "@/components/smoothui/contribution-graph"

/** A year of made-up contributions, the same on every render. */
function sampleYear(year: number): Array<ContributionData> {
  const days: Array<ContributionData> = []
  let seed = 7
  const random = () => {
    seed = (seed * 16_807) % 2_147_483_647
    return seed / 2_147_483_647
  }
  for (
    let day = new Date(Date.UTC(year, 0, 1));
    day.getUTCFullYear() === year;
    day.setUTCDate(day.getUTCDate() + 1)
  ) {
    const weekend = day.getUTCDay() === 0 || day.getUTCDay() === 6
    const count =
      random() < (weekend ? 0.7 : 0.25) ? 0 : Math.ceil(random() * 12)
    days.push({
      date: day.toISOString().slice(0, 10),
      count,
      level: Math.min(4, Math.ceil(count / 3)),
    })
  }
  return days
}

const meta = {
  title: "Components/ContributionGraph",
  component: ContributionGraph,
  args: { year: 2025, data: sampleYear(2025) },
  parameters: { layout: "padded" },
} satisfies Meta<typeof ContributionGraph>

export default meta
type Story = StoryObj<typeof meta>

/** From smoothui; not used on the site yet. */
export const Default: Story = {}

export const Empty: Story = { args: { data: [] } }

export const WithoutLegend: Story = { args: { showLegend: false } }
