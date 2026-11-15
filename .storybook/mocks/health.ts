import { fn } from "storybook/test"
import { healthToday } from "../fixtures"

// Stands in for src/lib/health.ts, whose server function reads Vercel Blob

export const getHealthStats = fn(async () => healthToday).mockName(
  "getHealthStats"
)
