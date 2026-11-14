import { resume } from "@/content/resume"
import { site, socialLinks } from "@/content/site"
import { toLondonDateTime } from "@/lib/dates"
import type { PostMeta } from "@/lib/posts"

// Schema.org data for search engines, as JSON-LD (https://schema.org). The
// root route describes the site and Rick once; other pages point at those by
// @id rather than repeating them.

const personId = `${site.url}/#person`
const websiteId = `${site.url}/#website`

/**
 * A head() meta entry that TanStack renders as a JSON-LD script, escaping it
 * for the page. The React router types meta entries as <meta> attributes only,
 * so this passes it off as one.
 */
const jsonLd = (data: Record<string, unknown>) =>
  ({
    "script:ld+json": { "@context": "https://schema.org", ...data },
  }) as unknown as React.JSX.IntrinsicElements["meta"]

/** The site and its author, for every page. */
export function siteJsonLd() {
  return jsonLd({
    "@graph": [
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: site.url,
        name: site.brand,
        description: site.description,
        inLanguage: "en-GB",
        author: { "@id": personId },
      },
      {
        "@type": "Person",
        "@id": personId,
        name: site.name,
        alternateName: "Rick",
        url: site.url,
        image: `${site.url}/avatar.jpg`,
        jobTitle: resume.title,
        email: `mailto:${resume.email}`,
        address: {
          "@type": "PostalAddress",
          addressLocality: "London",
          addressCountry: "GB",
        },
        // Profiles elsewhere, so search engines can tie them to this site
        sameAs: socialLinks
          .map(({ href }) => href)
          .filter((href) => href.startsWith("https://")),
      },
    ],
  })
}

/** The resume page, as a profile of Rick. */
export function resumeJsonLd() {
  return jsonLd({
    "@type": "ProfilePage",
    url: `${site.url}/resume`,
    name: `Resume - ${site.brand}`,
    isPartOf: { "@id": websiteId },
    mainEntity: { "@id": personId },
  })
}

/** A blog post, with the share image its page uses. */
export function postJsonLd(post: PostMeta, image: string) {
  const url = `${site.url}/blog/${post.slug}`
  return jsonLd({
    "@type": "BlogPosting",
    "@id": `${url}#post`,
    url,
    mainEntityOfPage: url,
    headline: post.title,
    description: post.summary,
    datePublished: toLondonDateTime(post.publishedAt),
    inLanguage: post.lang,
    keywords: post.categories,
    image,
    author: { "@id": personId },
    publisher: { "@id": personId },
    isPartOf: { "@id": websiteId },
  })
}
