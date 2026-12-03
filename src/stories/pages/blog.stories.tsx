import type { Meta, StoryObj } from "@storybook/tanstack-react"
import { page } from "../../../.storybook/router"
import { mobile } from "../../../.storybook/scenarios"
import { Route } from "@/routes/blog/index"

// The blog index. Filters live in the URL, so each state here is a link
// someone could share

const meta = {
  title: "Pages/Blog",
  parameters: { layout: "fullscreen", ...page(Route) },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const blog = (query?: Record<string, string | number>): Story => ({
  parameters: page(Route, { query }),
})

/** Recent years listed; older ones collapse into the archive. */
export const Index = blog()

export const InEnglish = blog({ lang: "en" })

export const Category = blog({ category: "Apple" })

/** Picking an archived year lists its posts. */
export const Year = blog({ year: 2008 })

export const Search = blog({ q: "iphone" })

export const NoResults = blog({ q: "zzzz" })

/** Filters wrap under the search box on a phone. */
export const Mobile: Story = { ...blog(), ...mobile }
