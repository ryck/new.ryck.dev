import { fn } from "storybook/test"
import { flightStats } from "../fixtures"

// Stands in for src/lib/flights.ts, whose server function reads Vercel Blob

export const getFlightStats = fn(async () => flightStats).mockName(
  "getFlightStats"
)
