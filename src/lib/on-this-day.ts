/** A date's place in the year, counting from 0 and as if every year were a leap year. */
function dayOfYear(date: string) {
  const [, month, day] = date.split("-").map(Number)
  return (Date.UTC(2000, month - 1, day) - Date.UTC(2000, 0, 1)) / 86_400_000
}

/** Days between two dates' places in the year, going round from December to January. */
function daysApart(a: string, b: string) {
  const gap = Math.abs(dayOfYear(a) - dayOfYear(b))
  return Math.min(gap, 366 - gap)
}

/**
 * Posts from today's date in earlier years, in the order given. When there are
 * none, those from three days either side, so the week is shown instead.
 */
export function onThisDay<T extends { publishedAt: string }>(
  posts: Array<T>,
  today: string
) {
  const earlier = posts.filter(
    (post) => post.publishedAt.slice(0, 4) < today.slice(0, 4)
  )
  const sameDay = earlier.filter(
    (post) => daysApart(post.publishedAt, today) === 0
  )
  if (sameDay.length > 0) return { range: "day" as const, posts: sameDay }
  const sameWeek = earlier.filter(
    (post) => daysApart(post.publishedAt, today) <= 3
  )
  return { range: "week" as const, posts: sameWeek }
}
