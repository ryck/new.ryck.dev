import type { Role } from "@/content/resume"
import { formatDate } from "@/lib/dates"

// Roles as the work experience timeline shows them

export type Company = {
  name: string
  url?: string
  logo?: string
  now?: string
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
        now: role.now,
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
 * Labels like "Dec 2025" and a length such as "6y 1m", counting both ends. A
 * current role runs to this month, or to `today` when given.
 */
export function period({ start, end }: Role, today = new Date()) {
  const [startYear, startMonth] = start.split("-").map(Number)
  const [endYear, endMonth] = end
    ? end.split("-").map(Number)
    : [today.getUTCFullYear(), today.getUTCMonth() + 1]
  const months = (endYear - startYear) * 12 + (endMonth - startMonth) + 1
  const years = Math.floor(months / 12)
  const rest = months % 12
  return {
    startLabel: formatDate(start, "month"),
    endLabel: end && formatDate(end, "month"),
    length: [years && `${years}y`, rest && `${rest}m`]
      .filter(Boolean)
      .join(" "),
  }
}
