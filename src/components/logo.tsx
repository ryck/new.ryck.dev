import { cn } from "cn"

// pathLength="1" lets the draw-in animation work without measuring paths in JS
const draw =
  "[stroke-dasharray:1] motion-safe:[stroke-dashoffset:1] motion-safe:animate-[logo-draw_var(--duration)_ease-in-out_var(--delay)_forwards]"

export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 480 480"
      fill="none"
      aria-hidden="true"
      className={cn("size-6", className)}
    >
      <path
        d="M14 10H466V462H14V10Z"
        pathLength="1"
        stroke="currentColor"
        strokeWidth="20"
        strokeLinecap="square"
        className={cn(draw, "[--delay:0.2s] [--duration:1s]")}
      />
      <path
        d="M105 386V86H255"
        pathLength="1"
        stroke="currentColor"
        strokeWidth="60"
        strokeLinecap="square"
        className={cn(draw, "[--delay:0.5s] [--duration:0.6s]")}
      />
      <path
        d="M375 86V386H225"
        pathLength="1"
        stroke="currentColor"
        strokeWidth="60"
        strokeLinecap="square"
        className={cn(draw, "[--delay:0.5s] [--duration:0.6s]")}
      />
    </svg>
  )
}
