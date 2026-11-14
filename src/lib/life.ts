// Rick's birth: 15 October 1979, 07:30 (months count from 0, so October is 9)
const BIRTH = new Date(Date.UTC(1979, 9, 15, 7, 30))
const DAY = 24 * 60 * 60 * 1000
const LUNAR_CYCLE_DAYS = 29.5
const MOON_DRIFT_CM_PER_YEAR = 3.8
const EARTH_CIRCUMFERENCE_KM = 40_075
// Earth's orbit is about 940 million km a year
const SUN_ORBIT_KM_PER_DAY = 940_000_000 / 365.25
// The Sun circles the Milky Way at about 230 km/s
const GALAXY_ORBIT_KM_PER_SECOND = 230
const HEARTBEATS_PER_MINUTE = 70

/** Age and "space" numbers for a given moment, using ryck.dev's formulas. */
export function lifeStats(now: Date) {
  let years = now.getUTCFullYear() - BIRTH.getUTCFullYear()
  const birthdayThisYear = new Date(
    Date.UTC(now.getUTCFullYear(), BIRTH.getUTCMonth(), BIRTH.getUTCDate())
  )
  if (now < birthdayThisYear) years -= 1

  let months =
    (now.getUTCFullYear() - BIRTH.getUTCFullYear()) * 12 +
    (now.getUTCMonth() - BIRTH.getUTCMonth())
  if (now.getUTCDate() < BIRTH.getUTCDate()) months -= 1

  const alive = now.getTime() - BIRTH.getTime()
  const days = Math.floor(alive / DAY)

  // Whole days from today's date, so the birthday itself counts as 0
  const today = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  )
  const nextBirthday =
    today <= birthdayThisYear.getTime()
      ? birthdayThisYear.getTime()
      : Date.UTC(
          now.getUTCFullYear() + 1,
          BIRTH.getUTCMonth(),
          BIRTH.getUTCDate()
        )
  const daysToBirthday = Math.round((nextBirthday - today) / DAY)

  return {
    years,
    months,
    days,
    daysToBirthday,
    moonOrbits: Math.round(days / LUNAR_CYCLE_DAYS),
    moonDistanceCm: Math.round(years * MOON_DRIFT_CM_PER_YEAR),
    distanceKm: days * EARTH_CIRCUMFERENCE_KM,
    sunOrbitKm: (alive / DAY) * SUN_ORBIT_KM_PER_DAY,
    galaxyOrbitKm: (alive / 1000) * GALAXY_ORBIT_KM_PER_SECOND,
    heartbeats: (alive / 60_000) * HEARTBEATS_PER_MINUTE,
  }
}
