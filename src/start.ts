import {
  createCsrfMiddleware,
  createMiddleware,
  createStart,
} from "@tanstack/react-start"

/** Short links, e.g. github.ryck.rocks goes to the GitHub profile. */
const shortLinks: Record<string, string> = {
  github: "https://github.com/ryck",
  linkedin: "https://www.linkedin.com/in/ryck/",
  x: "https://x.com/ryck",
  bsky: "https://bsky.app/profile/ryck.dev",
}

// The site lives on ryck.rocks for now and moves to ryck.dev later
const domains = new Set(["ryck.rocks", "ryck.dev"])

const shortLinkMiddleware = createMiddleware().server(({ request, next }) => {
  const [subdomain, ...domain] = new URL(request.url).hostname.split(".")
  const target = domains.has(domain.join("."))
    ? shortLinks[subdomain]
    : undefined
  return target ? Response.redirect(target, 308) : next()
})

// Defining requestMiddleware replaces Start's default, so the CSRF check on
// server functions has to be added back here
const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
})

export const startInstance = createStart(() => ({
  requestMiddleware: [shortLinkMiddleware, csrfMiddleware],
}))
