import { resume } from "@/content/resume"
import { profileUrls, site } from "@/content/site"
import { toLondonDateTime } from "@/lib/dates"
import type { PostMeta } from "@/lib/posts"

// Schema.org data for search engines, as JSON-LD (https://schema.org). The
// root route describes the site and Rick once; other pages point at those by
// @id rather than repeating them.

const personId = `${site.url}/#person`
const websiteId = `${site.url}/#website`
const blogId = `${site.url}/blog#blog`

const postUrl = (post: PostMeta) => `${site.url}/blog/${post.slug}`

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
        sameAs: profileUrls,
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

/**
 * The blog, with its latest posts by @id so each one's full data stays on its
 * own page. Only the latest: the sitemap already lists every post, and all ~450
 * would add ~45 KB to the page.
 */
export function blogJsonLd(posts: Array<PostMeta>, latest = 20) {
  return jsonLd({
    "@type": "Blog",
    "@id": blogId,
    url: `${site.url}/blog`,
    name: `Blog - ${site.brand}`,
    description: "Writing since 2004, mostly in Spanish.",
    inLanguage: [...new Set(posts.map((post) => post.lang))],
    author: { "@id": personId },
    publisher: { "@id": personId },
    isPartOf: { "@id": websiteId },
    blogPost: posts.slice(0, latest).map((post) => ({
      "@id": `${postUrl(post)}#post`,
      url: postUrl(post),
    })),
  })
}

/**
 * A blog post, with the share image its page uses, and the series it's part
 * of with its place in it.
 */
export function postJsonLd(
  post: PostMeta,
  image: string,
  series?: { name: string; index: number }
) {
  const url = postUrl(post)
  return jsonLd({
    "@type": "BlogPosting",
    "@id": `${url}#post`,
    url,
    mainEntityOfPage: url,
    headline: post.title,
    description: post.summary,
    datePublished: toLondonDateTime(post.publishedAt),
    dateModified: toLondonDateTime(post.updatedAt ?? post.publishedAt),
    inLanguage: post.lang,
    keywords: [...new Set([...post.categories, ...post.tags])],
    image,
    author: { "@id": personId },
    publisher: { "@id": personId },
    isPartOf: [
      { "@id": blogId },
      ...(series ? [{ "@type": "CreativeWorkSeries", name: series.name }] : []),
    ],
    ...(series && { position: series.index + 1 }),
  })
}

/** Home › Blog › Post, which search results can show in place of the URL. */
export function postBreadcrumbJsonLd(post: PostMeta) {
  return jsonLd({
    "@type": "BreadcrumbList",
    itemListElement: [
      { name: site.brand, item: site.url },
      { name: "Blog", item: `${site.url}/blog` },
      { name: post.title, item: postUrl(post) },
    ].map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      ...crumb,
    })),
  })
}
