import { describe, expect, it } from "vitest"
import { formatDate, toLondonDateTime } from "@/lib/dates"

describe("formatDate", () => {
  it("formats months and full dates the same anywhere", () => {
    expect(formatDate("2025-12", "month")).toBe("Dec 2025")
    expect(formatDate("2021-02-16", "full")).toBe("16 Feb 2021")
  })
})

describe("toLondonDateTime", () => {
  it("uses GMT in winter and BST in summer", () => {
    expect(toLondonDateTime("2021-02-16")).toBe("2021-02-16T00:00:00+00:00")
    expect(toLondonDateTime("2021-07-01")).toBe("2021-07-01T00:00:00+01:00")
  })

  // Clocks change at 1am, so midnight on those days is still the old time
  it("uses the offset London had at midnight on clock-change days", () => {
    expect(toLondonDateTime("2024-03-31")).toBe("2024-03-31T00:00:00+00:00")
    expect(toLondonDateTime("2024-10-27")).toBe("2024-10-27T00:00:00+01:00")
  })
})
