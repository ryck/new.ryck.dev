import { expect, test } from "@playwright/test"
import { mf2 } from "microformats-parser"

/** The JSON-LD blocks in a page's HTML, parsed. */
function jsonLd(html: string) {
  return [
    ...html.matchAll(
      /<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs
    ),
  ].map(([, json]) => JSON.parse(json ?? "") as Record<string, unknown>)
}

test("the resume parses as an h-resume", async ({ request }) => {
  const html = await (await request.get("/resume")).text()
  const { items } = mf2(html, { baseUrl: "https://ryck.dev/resume" })
  const [resume] = items
  expect(items).toHaveLength(1)
  expect(resume?.type).toEqual(["h-resume"])

  const { contact, summary, experience, skill } = resume?.properties ?? {}
  expect(contact?.[0]).toMatchObject({
    type: ["h-card"],
    properties: {
      name: ["Ricardo Gonzalez"],
      email: ["mailto:info@ryck.dev"],
      url: ["https://ryck.dev"],
    },
  })
  expect(String(summary?.[0])).toContain("Senior Software Engineer")
  expect(experience?.length).toBeGreaterThan(5)
  expect(experience?.[0]).toMatchObject({
    type: ["h-event"],
    properties: { location: ["Engine by Starling"] },
  })
  expect(skill).toContain("TypeScript")
})

test("pages describe the site, and posts themselves, as JSON-LD", async ({
  request,
}) => {
  const home = jsonLd(await (await request.get("/")).text())
  const graph = home[0]?.["@graph"] as Array<{ "@type": string }>
  expect(graph.map((item) => item["@type"])).toEqual(["WebSite", "Person"])

  const post = jsonLd(await (await request.get("/blog/unifi-usg-sky")).text())
  expect(post[1]).toMatchObject({
    "@type": "BlogPosting",
    url: "https://ryck.dev/blog/unifi-usg-sky",
    datePublished: expect.stringMatching(/T00:00:00\+0[01]:00$/),
  })
})

test("every page links Rick's profiles with rel=me", async ({ request }) => {
  const html = await (await request.get("/")).text()
  expect(html).toContain('<link rel="me" href="https://github.com/ryck"/>')
})

test("feeds and text files are served with the right type", async ({
  request,
}) => {
  const types = {
    "/rss": "application/xml",
    "/llms.txt": "text/plain",
    "/ryck.vcf": "text/vcard",
  }
  for (const [path, type] of Object.entries(types)) {
    const response = await request.get(path)
    expect(response.status(), path).toBe(200)
    expect(response.headers()["content-type"], path).toContain(type)
  }
})

test("the printed resume shows every role in light colours", async ({
  page,
}) => {
  await page.emulateMedia({ media: "print", colorScheme: "dark" })
  await page.goto("/resume")
  await expect(page.locator("header.site-header")).toBeHidden()
  await expect(page.getByRole("button", { name: "Email me" })).toBeHidden()
  // The oldest role starts closed on screen
  await expect(
    page.getByText("Supported the entire deployment lifecycle")
  ).toBeVisible()
  const background = await page.evaluate(
    () => getComputedStyle(document.body).backgroundColor
  )
  expect(background).toMatch(/oklch\(1 0 0\)|rgb\(255, 255, 255\)/)
})
