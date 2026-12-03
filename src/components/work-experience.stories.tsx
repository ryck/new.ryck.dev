import type { Meta, StoryObj } from "@storybook/tanstack-react"
import { WorkExperience } from "@/components/work-experience"
import { experience } from "@/content/resume"

const meta = {
  title: "Components/WorkExperience",
  component: WorkExperience,
  args: { roles: experience, openRoles: 2 },
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-page">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof WorkExperience>

export default meta
type Story = StoryObj<typeof meta>

/** As on the resume: the two latest roles open, the rest collapsed. */
export const Resume: Story = {}

export const AllClosed: Story = { args: { openRoles: 0 } }

/** Two roles at one company share its heading and logo. */
export const OneCompany: Story = {
  args: {
    roles: experience.filter(({ company }) => company === "10x Banking"),
    openRoles: 2,
  },
}

/** A company that has since changed its name, and one without a logo. */
export const RenamedAndNoLogo: Story = {
  args: {
    roles: [
      ...experience.filter(({ company }) => company.startsWith("Bookatable")),
      { ...experience.at(-1)!, logo: undefined },
    ],
  },
}
