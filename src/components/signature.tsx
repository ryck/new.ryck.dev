import { MotionConfigContext, motion } from "motion/react"
import type { Transition } from "motion/react"
import { useContext } from "react"
import type { ComponentProps } from "react"
import { useReducedMotion } from "@/hooks/use-reduced-motion"
import { cn } from "cn"

// Traced from a scan of the signature, one path per pen stroke, in the order
// they were written
const STROKES = [
  {
    d: "M13 25.2C12.8 25.8 12.4 27.5 12.1 28.6C11.8 29.7 11.5 30.9 11.2 32C10.9 33.1 10.6 34.3 10.3 35.4C10 36.5 9.7 37.6 9.4 38.8C9.1 39.9 8.8 41 8.6 42.2C8.3 43.3 8 44.4 7.7 45.6C7.5 46.7 7.1 47.8 6.9 48.9C6.6 50.1 6.4 51.2 6.1 52.4C5.9 53.5 5.7 54.6 5.4 55.8C5.2 56.9 5 58.3 4.8 59.2C4.7 60.2 4.6 61.1 4.5 61.5",
    length: 38,
  },
  {
    d: "M1.5 31.8C1.7 31.2 2.1 29.5 2.7 28.5C3.2 27.5 4 26.6 4.8 25.7C5.6 24.9 6.4 24 7.3 23.2C8.1 22.5 9 21.7 10 21C10.9 20.4 11.9 19.7 13 19.3C14.1 18.8 15.3 18.3 16.4 18.3C17.4 18.4 18.9 18.7 19.5 19.4C20.2 20.1 20.3 21.5 20.5 22.7C20.7 23.8 20.6 25 20.5 26.2C20.4 27.3 20.1 28.5 19.9 29.6C19.7 30.7 19.4 31.9 19 33C18.7 34.1 18.4 35.2 18 36.3C17.7 37.4 17.3 38.6 17 39.7C16.6 40.8 16.2 41.9 15.9 43C15.6 44.1 15.2 45.2 14.9 46.4C14.6 47.5 14.3 48.6 14.1 49.8C13.9 50.9 13.6 52.1 13.6 53.2C13.6 54.4 13.7 55.7 14.2 56.6C14.8 57.6 15.7 58.6 16.7 59C17.7 59.3 19 59.1 20.1 58.8C21.2 58.5 22.2 57.8 23.2 57.2C24.2 56.5 25.1 55.8 26 55.1C26.9 54.3 27.7 53.5 28.5 52.6C29.3 51.8 30 50.8 30.8 49.9C31.5 49.1 32.2 48.1 33 47.2C33.7 46.3 34.4 45.3 35.2 44.5C36 43.8 37.5 42.8 37.9 42.5C38.1 42.9 38.7 44.2 39 45.2C39.3 46.2 39.1 47.6 39.7 48.5C40.2 49.4 41.3 50.2 42.3 50.8C43.3 51.4 44.4 51.8 45.5 52C46.7 52.1 47.9 52 49 51.7C50.1 51.5 51.3 50.9 52.2 50.3C53.1 49.6 53.9 48.7 54.6 47.7C55.3 46.8 55.7 45.7 56.3 44.7C56.9 43.7 57.9 42.3 58.2 41.8C58.6 42.1 60.1 42.8 60.9 43.6C61.7 44.3 62.4 45.4 63.2 46.2C64.1 47 64.9 47.8 65.9 48.4C66.9 49.1 67.9 49.7 69 50.1C70.1 50.4 71.2 50.6 72.4 50.7C73.6 50.8 74.7 50.8 75.9 50.7C77 50.6 78.2 50.3 79.3 49.9C80.4 49.6 81.5 49 82.5 48.4C83.5 47.9 84.5 47.2 85.4 46.5C86.2 45.7 87.1 44.9 87.8 44C88.6 43.1 89.2 42.1 89.8 41.2C90.4 40.2 91 39.1 91.4 38C91.9 37 92.3 35.9 92.7 34.8C93.1 33.7 93.4 32.6 93.7 31.4C94 30.3 94.3 29.2 94.6 28C94.8 26.9 94.9 25.7 95 24.6C95.1 23.4 95.2 22.2 95.2 21.1C95.3 19.9 95.3 18.7 95.2 17.6C95.2 16.4 95.1 15.2 95 14.1C94.8 12.9 94.6 11.8 94.3 10.7C94 9.5 93.7 8.4 93.1 7.4C92.6 6.3 92 5.3 91.2 4.5C90.4 3.7 89.4 3 88.3 2.5C87.3 2 86.1 1.8 84.9 1.6C83.8 1.5 82.6 1.5 81.5 1.6C80.3 1.7 79.1 1.9 78 2.2C76.9 2.4 75.8 2.8 74.7 3.2C73.6 3.6 72.5 4 71.4 4.5C70.4 5 69.3 5.6 68.4 6.2C67.4 6.8 66.4 7.5 65.5 8.1C64.5 8.8 63.6 9.5 62.7 10.2C61.8 11 60.9 11.8 60 12.5C59.2 13.3 58.3 14.1 57.5 15C56.7 15.8 55.9 16.7 55.1 17.5C54.4 18.4 53.7 19.4 53 20.3C52.3 21.3 51.6 22.2 51 23.2C50.3 24.1 49.7 25.1 49 26.1C48.4 27.1 47.8 28.1 47.2 29C46.6 30 46 31 45.4 32.1C44.8 33.1 44.3 34.1 43.7 35.1C43.1 36.1 42.6 37.2 42 38.2C41.4 39.2 40.7 40.1 40.1 41.1C39.6 42.1 39.2 43.3 38.8 44.4C38.4 45.4 38 46.5 37.6 47.6C37.1 48.7 36.7 49.8 36.2 50.9C35.8 51.9 35.3 53 34.9 54.1C34.4 55.1 34 56.2 33.5 57.3C33.1 58.4 32.7 59.5 32.3 60.6C31.9 61.7 31.6 62.8 31.2 63.9C30.9 65 30.5 66.1 30.2 67.3C29.9 68.4 29.7 69.5 29.5 70.7C29.2 71.8 29 73 28.9 74.1C28.7 75.3 28.6 76.4 28.6 77.6C28.5 78.8 28.5 79.9 28.5 81.1C28.5 82.3 28.5 83.4 28.5 84.6C28.5 85.8 28.5 86.9 28.5 88.1C28.5 89.3 28.6 90.4 28.7 91.6C28.9 92.7 29.2 94.2 29.4 95C29.6 95.9 29.9 96.5 30 96.8",
    length: 339,
  },
]

const TOTAL_LENGTH = STROKES.reduce((total, { length }) => total + length, 0)

// How far the pen has written when each stroke starts
const LENGTH_BEFORE = STROKES.map((_, index) =>
  STROKES.slice(0, index).reduce((total, { length }) => total + length, 0)
)

// The pen lifts between strokes, in seconds
const STROKE_GAP = 0.15

type SignatureProps = Omit<ComponentProps<typeof motion.svg>, "children"> & {
  /** Seconds to write it, shared between the strokes by their length. */
  duration?: number
  /** Seconds to wait once it's in view. */
  delay?: number
  /** How each stroke speeds up and slows down. */
  ease?: Transition["ease"]
}

/**
 * Ryck's signature, written out when it first scrolls into view. Drawn in
 * the current text colour, so it follows the theme; with reduced motion
 * (the system's, or a surrounding MotionConfig's) it fades in whole instead.
 */
export function Signature({
  duration = 2,
  delay = 0,
  // CSS's `ease`: brisk, with a long settle
  ease = [0.25, 0.1, 0.25, 1],
  className,
  ...props
}: SignatureProps) {
  // A MotionConfig around it decides, as in the stories; otherwise the
  // site's setting, which follows the OS unless changed in the theme menu
  const { reducedMotion } = useContext(MotionConfigContext)
  const siteReduces = useReducedMotion()
  const reduce =
    reducedMotion === "always" || (reducedMotion !== "never" && siteReduces)
  const timings = STROKES.map(({ length }, index) => ({
    delay:
      delay +
      index * STROKE_GAP +
      (duration * LENGTH_BEFORE[index]) / TOTAL_LENGTH,
    duration: (duration * length) / TOTAL_LENGTH,
  }))

  return (
    <motion.svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 96.8 98.2"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      initial="hidden"
      whileInView="drawn"
      viewport={{ once: true, amount: "all" }}
      className={cn("h-auto w-24", className)}
      {...props}
    >
      <title>Ricardo Gonzalez's signature</title>
      {STROKES.map(({ d }, index) => (
        <motion.path
          key={d}
          d={d}
          variants={{
            hidden: { pathLength: 0, opacity: 0 },
            drawn: reduce
              ? {
                  pathLength: 1,
                  opacity: 1,
                  transition: { delay, duration: 0.3 },
                }
              : {
                  pathLength: 1,
                  opacity: 1,
                  transition: {
                    pathLength: { ...timings[index], ease },
                    // Hidden until its stroke starts, or the round cap shows
                    opacity: { delay: timings[index].delay, duration: 0 },
                  },
                },
          }}
        />
      ))}
    </motion.svg>
  )
}
