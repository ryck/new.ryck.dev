import { describe, expect, it } from "vitest"
import type { Role } from "@/content/resume"
import {
  careerStats,
  companyPeriod,
  groupByCompany,
  period,
} from "@/lib/experience"

const role = (overrides: Partial<Role>): Role => ({
  title: "Engineer",
  company: "Acme",
  start: "2020-01",
  highlights: [],
  ...overrides,
})

describe("groupByCompany", () => {
  it("groups consecutive roles at the same company", () => {
    const companies = groupByCompany([
      role({ company: "10x", title: "Engineering Manager" }),
      role({ company: "10x", title: "Senior Software Engineer" }),
      role({ company: "BBC" }),
    ])
    expect(companies.map(({ name, roles }) => [name, roles.length])).toEqual([
      ["10x", 2],
      ["BBC", 1],
    ])
  })

  it("keeps separate stints at the same company apart", () => {
    const companies = groupByCompany([
      role({ company: "Acme" }),
      role({ company: "Other" }),
      role({ company: "Acme" }),
    ])
    expect(companies.map(({ name }) => name)).toEqual(["Acme", "Other", "Acme"])
  })

  it("takes the company details from its first role", () => {
    const [company] = groupByCompany([
      role({ company: "Bookatable", now: "TheFork", logo: "/thefork.png" }),
    ])
    expect(company).toMatchObject({ now: "TheFork", logo: "/thefork.png" })
  })
})

describe("period", () => {
  it("counts both the first and last month", () => {
    expect(period(role({ start: "2019-07", end: "2025-07" })).length).toBe(
      "6y 1m"
    )
    expect(period(role({ start: "2016-08", end: "2016-10" })).length).toBe("3m")
    expect(period(role({ start: "2010-10", end: "2011-09" })).length).toBe("1y")
  })

  it("counts a current role in complete months, to the day", () => {
    const today = new Date("2026-12-04T12:00:00Z")
    expect(period(role({ start: "2025-12-08" }), today)).toEqual({
      startLabel: "Dec 2025",
      endLabel: undefined,
      length: "11m",
    })
    expect(period(role({ start: "2025-12" }), today).length).toBe("1y")
  })
})

describe("companyPeriod", () => {
  it("runs from the first role's start to the latest role's end", () => {
    const [company] = groupByCompany([
      role({ start: "2011-05", end: "2011-09" }),
      role({ start: "2010-10", end: "2011-04" }),
    ])
    expect(companyPeriod(company)).toBe("Oct 2010 — Sept 2011")
  })

  it("runs to the present while the latest role is current", () => {
    const [company] = groupByCompany([role({ start: "2025-12" })])
    expect(companyPeriod(company)).toBe("Dec 2025 — Present")
  })
})

describe("careerStats", () => {
  const today = new Date(Date.UTC(2026, 11, 4))
  const roles = [
    role({ company: "Now", start: "2025-12" }),
    role({ company: "10x", start: "2019-07", end: "2025-07" }),
    role({ company: "10x", start: "2018-07", end: "2019-06" }),
    role({ company: "BBC", start: "2012-11", end: "2016-07" }),
  ]

  it("counts whole years since the first role started", () => {
    expect(careerStats(roles, today)).toMatchObject({ years: 14, since: 2012 })
  })

  it("counts companies once, however many roles there", () => {
    expect(careerStats(roles, today)).toMatchObject({ companies: 3 })
  })

  it("counts the current role in complete months, to the day", () => {
    const current = (start: string) =>
      careerStats([role({ start }), ...roles.slice(1)], today).current.length
    expect(current("2025-12-08")).toBe("11m")
    expect(current("2025-12-04")).toBe("1y")
    // Without a day, from the 1st
    expect(current("2025-12")).toBe("1y")
  })

  it("adds up every role at a company for the longest stay", () => {
    expect(careerStats(roles, today).longest).toEqual({
      company: "10x",
      years: 7,
    })
  })
})
