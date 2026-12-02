import { createFileRoute } from "@tanstack/react-router"
import { featuredProjects } from "@/content/projects"
import { experience, resume } from "@/content/resume"
import { site, socialLinks } from "@/content/site"
import { formatDate } from "@/lib/dates"
import { getPosts } from "@/lib/posts"

// A plain-text guide to the site for AI tools, in the llms.txt format
// (https://llmstxt.org): a title, a summary, then sections of links, with
// the less important ones under "Optional"

const link = (title: string, url: string, note?: string) =>
  `- [${title}](${url})${note ? `: ${note}` : ""}`

function llmsTxt() {
  const posts = getPosts()
  const englishPosts = posts.filter((post) => post.lang === "en")

  return [
    `# ${site.name} (${site.brand})`,
    `> ${site.description}`,
    resume.about.join("\n\n"),
    "## Pages",
    [
      link(
        "Resume",
        `${site.url}/resume`,
        "experience, skills and contact details"
      ),
      link(
        "Projects",
        `${site.url}/projects`,
        "open source work and side projects"
      ),
      link(
        "Blog",
        `${site.url}/blog`,
        `${posts.length} posts, most of them an older archive in Spanish`
      ),
    ].join("\n"),
    "## Experience",
    experience
      .map(({ title, company, start, end }) => {
        const dates = `${formatDate(start, "month")} – ${end ? formatDate(end, "month") : "present"}`
        return `- ${title}, ${company} (${dates})`
      })
      .join("\n"),
    "## Projects",
    featuredProjects
      .map(({ name, url, description }) => link(name, url, description))
      .join("\n"),
    "## Posts in English",
    englishPosts
      .map((post) =>
        link(post.title, `${site.url}/blog/${post.slug}`, post.summary)
      )
      .join("\n"),
    "## Contact",
    socialLinks
      .filter(({ label }) => label !== "RSS")
      .map(({ label, href }) => link(label, href))
      .join("\n"),
    "## Optional",
    [
      link("RSS feed", `${site.url}/rss`, "every post"),
      link("vCard", `${site.url}/ryck.vcf`, "contact card"),
      link("Stats", `${site.url}/stats`),
      link("Uses", `${site.url}/uses`, "hardware and software I use"),
    ].join("\n"),
  ].join("\n\n")
}

export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: () =>
        new Response(`${llmsTxt()}\n`, {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control":
              "public, s-maxage=3600, stale-while-revalidate=86400",
          },
        }),
    },
  },
})
