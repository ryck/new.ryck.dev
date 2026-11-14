import type { Meta, StoryObj } from "@storybook/react-vite"
import { pageStory } from "../../../.storybook/router"
import { mobile } from "../../../.storybook/scenarios"
import { Route } from "@/routes/blog/index"

// The blog index. Filters live in the URL, so each state here is a link
// someone could share

const meta = {
  title: "Pages/Blog",
  parameters: { page: true, layout: "fullscreen" },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const blog = (url = "/blog/"): Story => ({
  render: pageStory(Route, { path: "/blog/", url }),
})

/** Recent years listed; older ones collapse into the archive. */
export const Index = blog()

export const InEnglish = blog("/blog/?lang=en")

export const Category = blog("/blog/?category=Apple")

/** Picking an archived year lists its posts. */
export const Year = blog("/blog/?year=2008")

export const Search = blog("/blog/?q=iphone")

export const NoResults = blog("/blog/?q=zzzz")

/** Filters wrap under the search box on a phone. */
export const Mobile: Story = { ...blog(), ...mobile }
