import type { Role } from "@/content/resume"
import { formatDate } from "@/lib/dates"

// Roles as the work experience timeline shows them

export type Company = {
  name: string
  url?: string
  logo?: string
  country?: string
  now?: string
  closed?: boolean
  roles: Array<Role>
}

/** Consecutive roles at the same company, as one company with its roles. */
export function groupByCompany(roles: Array<Role>) {
  const companies: Array<Company> = []
  for (const role of roles) {
    const last = companies.at(-1)
    if (last?.name === role.company) last.roles.push(role)
    else
      companies.push({
        name: role.company,
        url: role.url,
        logo: role.logo,
        country: role.country,
        now: role.now,
        closed: role.closed,
        roles: [role],
      })
  }
  return companies
}

/** When the company's roles ran, like "Oct 2010 — Sept 2011" or "… — Present". */
export function companyPeriod({ roles }: Company) {
  // Roles are newest first
  const { end } = roles[0]
  const { start } = roles[roles.length - 1]
  return `${formatDate(start, "month")} — ${end ? formatDate(end, "month") : "Present"}`
}

/**
 * Labels like "Dec 2025" and a length such as "6y 1m". A past role counts both
 * its first and last month; a current one counts the complete months it has run
 * so far, to `today` when given.
 */
export function period(role: Role, today = new Date()) {
  const { start, end } = role
  const months = end ? monthsIn(role, today) : monthsSince(start, today)
  return {
    startLabel: formatDate(start, "month"),
    endLabel: end && formatDate(end, "month"),
    length: lengthLabel(months),
  }
}

/** A number of months as "6y 1m", "11m" or "1y". */
function lengthLabel(months: number) {
  const years = Math.floor(months / 12)
  const rest = months % 12
  return [years && `${years}y`, rest && `${rest}m`].filter(Boolean).join(" ")
}

/**
 * Complete months from `start` to `today`, so a role started on 8 December
 * reaches a year on the next 8 December. Without a day, from the 1st.
 */
function monthsSince(start: string, today: Date) {
  const [year, month, day = 1] = start.split("-").map(Number)
  const months =
    (today.getUTCFullYear() - year) * 12 + (today.getUTCMonth() + 1 - month)
  return today.getUTCDate() < day ? months - 1 : months
}

/** How many months a role ran, counting both ends; a current one runs to this month. */
function monthsIn({ start, end }: Role, today: Date) {
  const [startYear, startMonth] = start.split("-").map(Number)
  const [endYear, endMonth] = end
    ? end.split("-").map(Number)
    : [today.getUTCFullYear(), today.getUTCMonth() + 1]
  return (endYear - startYear) * 12 + (endMonth - startMonth) + 1
}

/**
 * Numbers for the Stats page from the roles, newest first: whole years since
 * the first one started, how many companies, how long the current role has
 * run so far, and the company stayed at longest, adding up every role there.
 */
export function careerStats(roles: Array<Role>, today = new Date()) {
  const first = roles[roles.length - 1]
  const firstYear = Number(first.start.slice(0, 4))
  const months = new Map<string, number>()
  for (const role of roles)
    months.set(
      role.company,
      (months.get(role.company) ?? 0) + monthsIn(role, today)
    )
  const [longestCompany, longestMonths] = [...months].reduce((a, b) =>
    b[1] > a[1] ? b : a
  )
  return {
    years: Math.floor(monthsIn({ ...first, end: undefined }, today) / 12),
    since: firstYear,
    companies: months.size,
    current: {
      company: roles[0].company,
      length: period(roles[0], today).length,
    },
    longest: { company: longestCompany, years: Math.floor(longestMonths / 12) },
  }
}
