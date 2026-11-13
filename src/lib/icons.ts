export type Icon = {
  name: string
  svg: string
  jsx: string
}

const lucideFiles = import.meta.glob<string>(
  "/src/content/icons/lucide/*.svg",
  {
    query: "?raw",
    import: "default",
    eager: true,
  }
)

const animatedFiles = import.meta.glob<string>(
  "/src/content/icons/animated/*.svg",
  { query: "?raw", import: "default", eager: true }
)

const camelCase = (value: string) =>
  value.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())

/** `money-box` → `MoneyBoxIcon` */
const componentName = (name: string) =>
  `${camelCase(name).replace(/^./, (letter) => letter.toUpperCase())}Icon`

/** `overflow:visible;stroke-width:2` → `{{ overflow: "visible", strokeWidth: "2" }}` */
function styleObject(css: string) {
  const entries = css
    .split(";")
    .map((rule) => rule.split(":").map((part) => part.trim()))
    .filter(([property, value]) => property && value)
    .map(([property, value]) => `${camelCase(property)}: "${value}"`)
  return `{{ ${entries.join(", ")} }}`
}

/** Turns an SVG file into a React component that passes its props to the <svg>. */
function toJsx(name: string, svg: string) {
  let markup = svg
    .replace(/\sclass=/g, " className=")
    .replace(
      /\s([a-z]+(?:-[a-z]+)+)=/g,
      (_, attribute: string) => ` ${camelCase(attribute)}=`
    )
    .replace(
      /style="([^"]*)"/g,
      (_, css: string) => `style=${styleObject(css)}`
    )
    .replace(/<style>([\s\S]*?)<\/style>/g, "<style>{`$1`}</style>")

  // Spread the props last on the root, so size, className and so on win
  const openingEnd = markup.indexOf(">")
  const multiline = markup.slice(0, openingEnd).includes("\n")
  markup = multiline
    ? `${markup.slice(0, openingEnd)}  {...props}\n${markup.slice(openingEnd)}`
    : `${markup.slice(0, openingEnd)} {...props}${markup.slice(openingEnd)}`

  const body = markup
    .split("\n")
    .map((line) => `    ${line}`)
    .join("\n")

  return `import type { SVGProps } from "react"

export function ${componentName(name)}(props: SVGProps<SVGSVGElement>) {
  return (
${body}
  )
}
`
}

function toIcons(files: Record<string, string>): Array<Icon> {
  return Object.entries(files)
    .map(([path, raw]) => {
      const name = path.slice(path.lastIndexOf("/") + 1, -".svg".length)
      const svg = raw.trim()
      return { name, svg, jsx: toJsx(name, svg) }
    })
    .toSorted((a, b) => a.name.localeCompare(b.name))
}

/** Lucide-style icons: drawn for Lucide but not released yet, and a few of my own. */
export const lucideIcons = toIcons(lucideFiles)

/** Animated icons based on Lucide ones, with their own colours and motion. */
export const animatedIcons = toIcons(animatedFiles)
