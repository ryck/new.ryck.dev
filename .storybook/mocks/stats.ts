import { fn } from "storybook/test"
import { gitHubStats, npmStats } from "../fixtures"

// Stands in for src/lib/stats.ts, whose server functions call GitHub and npm

export const NPM_PACKAGES = ["rtk-query-devtools"]

export const getGitHubStats = fn(async () => gitHubStats).mockName(
  "getGitHubStats"
)

export const getNpmStats = fn(async () => npmStats).mockName("getNpmStats")
