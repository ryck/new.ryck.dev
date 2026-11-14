import { defineConfig } from "vitest/config"

// Unit tests for the plain functions in src. They run without the app's Vite
// plugins (Start, MDX, Tailwind), which they don't need. Browser tests are in
// e2e/ and run with Playwright
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    include: ["src/**/*.test.ts"],
  },
})
