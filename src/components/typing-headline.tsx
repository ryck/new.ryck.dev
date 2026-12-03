import { useReducedMotion } from "@/hooks/use-reduced-motion"
import { useEffect, useMemo, useRef, useState } from "react"
import type { ReactNode } from "react"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export type TypingWord = {
  text: string
  /** Language tag, so the word renders with the right glyphs. */
  lang?: string
  /** Shown in a tooltip when the word is hovered. */
  hint?: ReactNode
}

type TypingHeadlineProps = {
  /** Typed in rotation. The first is on screen from the start, and is the only one when motion is reduced. */
  words: TypingWord[]
  /** Freezes the typing where it is, e.g. while the pointer is over it. */
  paused?: boolean
  /** Milliseconds per typed character; deleting is twice as fast. */
  typeSpeed?: number
  /** How long a finished word stays on screen, in milliseconds. */
  holdMs?: number
  /** Keeps going round. Otherwise stops back on the first word after one pass. */
  loop?: boolean
}

const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" })

/** Characters as people see them, so accents and joined glyphs type as one. */
const graphemes = (text: string) =>
  Array.from(segmenter.segment(text), ({ segment }) => segment)

/** A word typed out, deleted and replaced by the next one, in a loop. */
export function TypingHeadline({
  words,
  paused = false,
  typeSpeed = 90,
  holdMs = 2000,
  loop = true,
}: TypingHeadlineProps) {
  const reduce = useReducedMotion()
  const letters = useMemo(
    () => words.map((word) => graphemes(word.text)),
    [words]
  )
  // Starts on the first word, fully typed, so the server-rendered page reads right
  const [typing, setTyping] = useState({
    word: 0,
    length: letters[0]?.length ?? 0,
    deleting: false,
    // Times it's gone past the last word and back to the first
    rounds: 0,
  })

  useEffect(() => {
    if (paused || reduce || letters.length < 2) return
    const { word, length, deleting, rounds } = typing
    const typed = !deleting && length === letters[word].length
    if (!loop && rounds > 0 && typed) return
    const step = (() => {
      if (!deleting && !typed) {
        return { delay: typeSpeed, next: { ...typing, length: length + 1 } }
      }
      if (!deleting) {
        return { delay: holdMs, next: { ...typing, deleting: true } }
      }
      if (length > 0) {
        return { delay: typeSpeed / 2, next: { ...typing, length: length - 1 } }
      }
      const nextWord = (word + 1) % letters.length
      return {
        delay: typeSpeed * 2,
        next: {
          word: nextWord,
          length: 0,
          deleting: false,
          rounds: nextWord === 0 ? rounds + 1 : rounds,
        },
      }
    })()
    const timeout = setTimeout(() => setTyping(step.next), step.delay)
    return () => clearTimeout(timeout)
  }, [typing, paused, reduce, letters, typeSpeed, holdMs, loop])

  // The word's width, measured, so it can ease from one length to the next
  // and slide the text after it smoothly instead of a letter at a time
  const wordRef = useRef<HTMLSpanElement>(null)
  const [width, setWidth] = useState<number>()
  useEffect(() => {
    const word = wordRef.current
    if (!word) return
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.borderBoxSize[0].inlineSize)
    )
    observer.observe(word)
    return () => observer.disconnect()
  }, [])

  const index = reduce ? 0 : typing.word
  const current = words[index]
  const text = reduce
    ? current?.text
    : letters[index]?.slice(0, typing.length).join("")

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span
            lang={current?.lang}
            // Clipped, so new letters are revealed as the width grows
            className="inline-block overflow-x-clip whitespace-nowrap motion-safe:transition-[width] motion-safe:ease-linear"
            // As long as one keystroke, so the text moves at a steady speed
            style={{
              width,
              transitionDuration: `${typing.deleting ? typeSpeed / 2 : typeSpeed}ms`,
            }}
          />
        }
      >
        <span ref={wordRef} className="inline-block">
          {/* A zero-width space keeps the line box while the word is empty */}
          {text || "\u200B"}
        </span>
      </TooltipTrigger>
      {current?.hint && <TooltipContent>{current.hint}</TooltipContent>}
    </Tooltip>
  )
}
