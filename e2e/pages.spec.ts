import { AxeBuilder } from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

// Every top-level page, an English post and the error pages
const pages = [
  { path: "/", title: "ryck.dev" },
  { path: "/projects", title: "Projects - ryck.dev" },
  { path: "/resume", title: "Resume - ryck.dev" },
  { path: "/blog", title: "Blog - ryck.dev" },
  { path: "/stats", title: "Stats - ryck.dev" },
  { path: "/icons", title: "Icons - ryck.dev" },
  { path: "/uses", title: "Uses - ryck.dev" },
  {
    path: "/blog/unifi-usg-sky",
    title: "How to make your USG work with Sky Broadband - ryck.dev",
  },
  { path: "/404", title: "Page not found - ryck.dev", status: 404 },
  { path: "/500", title: "Something went wrong - ryck.dev", status: 500 },
]

// Vercel serves its analytics scripts only once deployed
test.beforeEach(async ({ page }) => {
  await page.route("**/_vercel/**", (route) =>
    route.fulfill({ contentType: "text/javascript", body: "" })
  )
})

for (const { path, title, status = 200 } of pages) {
  test.describe(path, () => {
    test("loads without errors", async ({ page }) => {
      const errors: Array<string> = []
      page.on("pageerror", (error) => errors.push(error.message))
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text())
      })

      const response = await page.goto(path)
      expect(response?.status()).toBe(status)
      await expect(page).toHaveTitle(title)
      await page.waitForLoadState("networkidle")

      // The error pages report their own status, and /500 logs the error
      // it throws on purpose
      const unexpected = errors.filter(
        (error) =>
          !error.includes("This page always fails") &&
          !error.includes(`status of ${status}`)
      )
      expect(unexpected).toEqual([])
    })

    test("has no accessibility violations", async ({ page }) => {
      // Rows fade in as they scroll into view; reduced motion shows them at
      // once, so contrast is checked on their final colours
      await page.emulateMedia({ reducedMotion: "reduce" })
      await page.goto(path)
      await page.waitForLoadState("networkidle")
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze()
      // Rule ids and the elements that broke them, so failures are readable
      expect(
        violations.map(({ id, nodes }) => ({
          id,
          targets: nodes.map(({ target }) => target.join(" ")),
        }))
      ).toEqual([])
    })
  })
}
