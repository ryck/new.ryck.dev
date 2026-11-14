// Settings that page scenarios share, spread into a story

/** A phone-sized screen (414 × 896), using Storybook's built-in viewports. */
export const mobile = {
  globals: { viewport: { value: "mobile2", isRotated: false } },
}

/** The light theme (dark is the default; see preview.tsx). */
export const light = { globals: { theme: "light" } }
