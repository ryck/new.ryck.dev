import { addons } from "storybook/manager-api"
import { create } from "storybook/theming"

// Storybook's own UI in the site's dark theme, branded like the site header:
// the logo, then "ryck.dev" in mono with the accent on "dev"

const logo = `<svg viewBox="0 0 480 480" fill="none" width="22" height="22" aria-hidden="true" style="flex:none">
  <path d="M14 10H466V462H14V10Z" stroke="currentColor" stroke-width="20" stroke-linecap="square"/>
  <path d="M105 386V86H255" stroke="currentColor" stroke-width="60" stroke-linecap="square"/>
  <path d="M375 86V386H225" stroke="currentColor" stroke-width="60" stroke-linecap="square"/>
</svg>`

const brandTitle = `<span style="display:flex;align-items:center;gap:10px;font:500 14px/1 'JetBrains Mono',ui-monospace,monospace;color:#fafafa">
  ${logo}<span>ryck<span style="color:#a1a1a1">.</span><span style="color:#d08700">dev</span></span>
</span>`

addons.setConfig({
  theme: create({
    base: "dark",
    brandTitle,
    brandUrl: "https://ryck.dev",
    brandTarget: "_blank",
    // Accent and surfaces from src/styles.css (dark theme)
    colorPrimary: "#d08700",
    colorSecondary: "#d08700",
    appBg: "#0a0a0a",
    appContentBg: "#0a0a0a",
    appPreviewBg: "#0a0a0a",
    appBorderColor: "rgba(255, 255, 255, 0.1)",
    barBg: "#171717",
    barSelectedColor: "#d08700",
    fontBase: "'Inter Variable', Inter, system-ui, sans-serif",
    fontCode: "'JetBrains Mono', ui-monospace, monospace",
  }),
})
