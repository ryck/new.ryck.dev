import { Glitch } from "@/components/canvasui/Glitch"

/**
 * The status code and title of an error page, centred, glitching every few
 * seconds in browsers that can draw HTML into a canvas.
 */
export function ErrorHeading({ code, title }: { code: number; title: string }) {
  return (
    // The glitch draws inside a canvas, which its content doesn't size, so
    // this sets the width and height
    <Glitch interval={2.5} className="mt-10 h-72 w-full sm:h-80">
      <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
        <p
          aria-hidden="true"
          className="font-mono text-9xl leading-none font-semibold tracking-tighter text-primary sm:text-[10rem]"
        >
          {code}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {title}
        </h1>
      </div>
    </Glitch>
  )
}
