"use client"

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"
import { reducedMotionQuery } from "@/lib/motion"

type HtmlInCanvasContext = CanvasRenderingContext2D & {
  drawElementImage: (element: Element, x: number, y: number) => DOMMatrix | void
}

type HtmlInCanvasElement = HTMLCanvasElement & {
  updateElementGeometry?: (
    element: Element,
    options: { canvasTransform: DOMMatrix }
  ) => void
}

type PaintableCanvas = HTMLCanvasElement & {
  onpaint?: (() => void) | null
  requestPaint?: () => void
}

/**
 * Android can expose the API, but renderer crashes were reported on effect
 * pages. Keep it on the overlay fallback, same as Blaze.
 */
function isHtmlInCanvasBlocked(): boolean {
  if (typeof navigator === "undefined") return false
  const platform = (
    navigator as Navigator & {
      userAgentData?: { platform?: string }
    }
  ).userAgentData?.platform
  return platform === "Android" || /Android/i.test(navigator.userAgent)
}

/** Configure the capture subtree for both generations of the experimental API. */
function prepareHtmlInCanvas(source: HTMLCanvasElement, content: HTMLElement) {
  if ("content" in source) {
    source.setAttribute("content", "drawable")
    content.setAttribute("drawable", "")
  } else {
    source.setAttribute("layoutsubtree", "")
  }
}

/** Capture pixels and keep the native DOM hit-test region aligned with them. */
function drawHtmlInCanvas(
  source: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
  content: HTMLElement
) {
  const transform = (context as HtmlInCanvasContext).drawElementImage(
    content,
    0,
    0
  )
  const canvas = source as HtmlInCanvasElement
  // Older builds return a matrix and need the geometry set by hand; Chrome
  // 157+ synchronizes 2D canvases itself and returns nothing.
  if (transform && typeof canvas.updateElementGeometry === "function") {
    canvas.updateElementGeometry(content, { canvasTransform: transform })
  }
}

export function supportsHtmlInCanvas(): boolean {
  if (typeof document === "undefined" || isHtmlInCanvasBlocked()) return false
  const probe = document.createElement("canvas") as PaintableCanvas
  const ctx = probe.getContext("2d") as Partial<HtmlInCanvasContext> | null
  return Boolean(
    ctx &&
    typeof ctx.drawElementImage === "function" &&
    typeof probe.requestPaint === "function"
  )
}

export interface SnowfallOptions {
  /** Flakes per 100×100 CSS px. */
  density?: number
  /** Fall speed multiplier. */
  speed?: number
  /** Sideways drift in CSS px per second. Negative blows left. */
  wind?: number
  /** Smallest and largest flake radius in CSS px. */
  size?: [number, number]
  /** Snow colour. Defaults to the `--snowfall-color` CSS variable, or white. */
  color?: string
  /** Let snow settle on the content. Needs HTML-in-Canvas. */
  settle?: boolean
  /**
   * Chance (0–1) that a flake settles when it touches a ledge. Lower lets
   * snow slip past small text and reach what's underneath.
   */
  stick?: number
  /** Deepest a pile of settled snow gets, in CSS px. */
  maxDepth?: number
  /** Seconds settled snow lasts before melting. 0 keeps it forever. */
  melt?: number
  /** Brush settled snow away with the pointer. */
  brush?: boolean
}

export interface SnowfallElements {
  /** Root element; pointer events for brushing are read from it. */
  root: HTMLElement
  /** Canvas with layoutsubtree that hosts the HTML content. */
  source: HTMLCanvasElement
  /** The element inside the source canvas that gets captured. */
  content: HTMLElement
  /** Canvas the snow renders to, laid over the root. */
  output: HTMLCanvasElement
}

export interface SnowfallInstance {
  /** Update effect options live. */
  setOptions: (options: SnowfallOptions) => void
  /** Re-read canvas size. Call when the element is resized. */
  resize: () => void
  /** Stop the loop and remove listeners. */
  destroy: () => void
}

const DEFAULTS: Required<Omit<SnowfallOptions, "color">> &
  Pick<SnowfallOptions, "color"> = {
  density: 1.2,
  speed: 1,
  wind: 10,
  size: [0.8, 2.6],
  color: undefined,
  settle: true,
  stick: 0.5,
  maxDepth: 8,
  melt: 30,
  brush: true,
}

/** Settled snow lives on a grid of CELL × CELL CSS px. */
const CELL = 2
/** Opacity (0–255) above which a content pixel counts as a ledge. */
const SOLID_ALPHA = 96
/** Most often the ledge mask is re-read while the content keeps repainting. */
const MASK_INTERVAL = 200
/** How often the colour is re-read, so theme changes reach the snow. */
const COLOR_INTERVAL = 500
/** Most often the settled snow is fully redrawn (melting, brushing). */
const LAYER_INTERVAL = 100
const BRUSH_RADIUS = 14
/** Most brushed grains in the air at once; past that they just vanish. */
const MAX_LOOSE = 400
/** How fast brushed grains fall back, in CSS px per second². */
const GRAVITY = 160
const LOOSE_MAX_FALL = 70

/** Stable pseudo-random 0–1 for a grid cell. */
const hash = (index: number, salt: number) => {
  const value = Math.sin(index * 12.9898 + salt * 78.233) * 43_758.5453
  return value - Math.floor(value)
}

const random = (min: number, max: number) => min + Math.random() * (max - min)

type Flake = {
  x: number
  y: number
  r: number
  vy: number
  swing: number
  phase: number
  freq: number
  /** Sideways push from the brush, in CSS px per second; it dies down */
  drift?: number
  /** Brushed off a pile: gone once it lands or leaves, rather than respawning */
  loose?: boolean
}

export function createSnowfall(
  elements: SnowfallElements,
  options: SnowfallOptions = {}
): SnowfallInstance | null {
  const config = { ...DEFAULTS, ...options }
  const { root, source, content, output } = elements

  const ctx = output.getContext("2d")
  if (!ctx) return null

  // Read back every time the content changes, to find the ledges
  const sourceCtx = source.getContext("2d", { willReadFrequently: true })
  const paintable = source as PaintableCanvas
  const htmlInCanvas = Boolean(
    !isHtmlInCanvasBlocked() &&
    source.contains(content) &&
    sourceCtx &&
    typeof (sourceCtx as Partial<HtmlInCanvasContext>).drawElementImage ===
      "function" &&
    typeof paintable.requestPaint === "function"
  )

  const layer = document.createElement("canvas")
  const layerCtx = layer.getContext("2d")
  let pixelsReadable = Boolean(htmlInCanvas && layerCtx)

  let width = 0
  let height = 0
  let dpr = 1
  let cols = 0
  let rows = 0
  /** Content pixels, 1 = ledge */
  let mask = new Uint8Array(0)
  /** When each settled cell melts (seconds on `time`), 0 = empty */
  let snow = new Float32Array(0)
  let settled: Array<number> = []
  let maskDirty = false
  let lastMaskRead = -Infinity
  let lastColorRead = -Infinity
  let lastLayerDraw = -Infinity
  let layerDirty = false
  let flakes: Array<Flake> = []
  let color = "#fff"
  let time = 0

  if (htmlInCanvas) {
    prepareHtmlInCanvas(source, content)
    paintable.onpaint = () => {
      try {
        sourceCtx!.reset()
        drawHtmlInCanvas(source, sourceCtx!, content)
        maskDirty = true
        wake()
      } catch {}
    }
  }

  function spawn(flake: Partial<Flake> = {}, above = false): Flake {
    const [min, max] = config.size
    const r = random(min, Math.max(min, max))
    return {
      x: random(0, width),
      y: above ? -r - random(0, height) : -r - random(0, 20),
      r,
      // Bigger flakes are closer, so they fall faster
      vy: 18 + r * 14 + random(0, 10),
      swing: random(6, 22),
      phase: random(0, Math.PI * 2),
      freq: random(0.4, 1.4),
      ...flake,
    }
  }

  function syncFlakeCount() {
    const target = Math.round(((width * height) / 10_000) * config.density)
    // Brushed grains don't count towards the density
    const falling = flakes.filter((flake) => !flake.loose)
    const loose = flakes.filter((flake) => flake.loose)
    falling.length = Math.min(falling.length, target)
    while (falling.length < target) falling.push(spawn({}, true))
    flakes = [...falling, ...loose]
  }

  function readColor() {
    const variable = getComputedStyle(output)
      .getPropertyValue("--snowfall-color")
      .trim()
    const next = config.color ?? (variable || "#fff")
    if (next !== color) {
      color = next
      layerDirty = true
    }
  }

  function syncCanvasSize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    if (htmlInCanvas) {
      // Children of a canvas don't size it, so follow the content's height
      source.style.height = `${content.offsetHeight}px`
    }
    const nextWidth = output.clientWidth
    const nextHeight = output.clientHeight
    const resized = nextWidth !== width || nextHeight !== height
    width = nextWidth
    height = nextHeight
    output.width = Math.max(1, Math.round(width * dpr))
    output.height = Math.max(1, Math.round(height * dpr))
    layer.width = output.width
    layer.height = output.height
    if (resized) {
      cols = Math.ceil(width / CELL)
      rows = Math.ceil(height / CELL)
      mask = new Uint8Array(cols * rows)
      snow = new Float32Array(cols * rows)
      settled = []
    }
    layerDirty = true
    readColor()
    syncFlakeCount()
    if (htmlInCanvas) {
      const sourceWidth = Math.max(1, Math.round(source.clientWidth * dpr))
      const sourceHeight = Math.max(1, Math.round(source.clientHeight * dpr))
      if (source.width !== sourceWidth || source.height !== sourceHeight) {
        source.width = sourceWidth
        source.height = sourceHeight
      }
      maskDirty = true
      paintable.requestPaint!()
    }
  }

  /**
   * Turn the captured content into ledges. A cell is a ledge if any pixel in
   * it is solid, so hairlines like a 1px border still catch snow.
   */
  function readMask() {
    if (!pixelsReadable || !sourceCtx) return
    try {
      const rootBox = output.getBoundingClientRect()
      const sourceBox = source.getBoundingClientRect()
      const offsetX = sourceBox.left - rootBox.left
      const offsetY = sourceBox.top - rootBox.top
      // Source pixels per CSS px
      const scale = source.width / Math.max(sourceBox.width, 1)
      const { data } = sourceCtx.getImageData(0, 0, source.width, source.height)
      mask.fill(0)
      for (let sy = 0; sy < source.height; sy++) {
        const y = Math.floor((sy / scale + offsetY) / CELL)
        if (y < 0 || y >= rows) continue
        const rowStart = sy * source.width
        for (let sx = 0; sx < source.width; sx++) {
          if (data[(rowStart + sx) * 4 + 3] <= SOLID_ALPHA) continue
          const x = Math.floor((sx / scale + offsetX) / CELL)
          if (x >= 0 && x < cols) mask[y * cols + x] = 1
        }
      }
      for (let i = 0; i < mask.length; i++) {
        // Content that moved over a pile pushes the snow out
        if (mask[i] && snow[i]) {
          snow[i] = 0
          layerDirty = true
        }
      }
    } catch (error) {
      console.warn(
        "Snowfall can't read the content, so snow won't settle:",
        error
      )
      pixelsReadable = false
      mask.fill(0)
    }
  }

  const inside = (x: number, y: number) =>
    x >= 0 && x < cols && y >= 0 && y < rows
  const solid = (x: number, y: number) =>
    inside(x, y) && (mask[y * cols + x] === 1 || snow[y * cols + x] > 0)

  /** Drop one grain of snow at a column, letting it slide like sand. */
  function deposit(x: number, y: number) {
    // Find a resting spot just above a ledge, a few cells down at most
    let resting = -1
    for (let i = 0; i < 4; i++) {
      if (!solid(x, y + i) && solid(x, y + i + 1)) {
        resting = y + i
        break
      }
    }
    if (resting < 0) return
    y = resting
    for (let step = 0; step < 6; step++) {
      if (!solid(x, y + 1)) {
        y++
        continue
      }
      const left =
        inside(x - 1, y + 1) && !solid(x - 1, y) && !solid(x - 1, y + 1)
      const right =
        inside(x + 1, y + 1) && !solid(x + 1, y) && !solid(x + 1, y + 1)
      if (left && right) x += Math.random() < 0.5 ? -1 : 1
      else if (left) x--
      else if (right) x++
      else break
      y++
    }
    if (!inside(x, y) || !solid(x, y + 1)) return

    let depth = 0
    while (depth * CELL < config.maxDepth && snow[(y + depth + 1) * cols + x])
      depth++
    if (depth * CELL >= config.maxDepth) return

    const index = y * cols + x
    snow[index] =
      config.melt > 0 ? time + config.melt * random(0.6, 1.4) : Infinity
    settled.push(index)
    drawGrain(index)
  }

  /**
   * Each grain is a soft lump, a little bigger than its cell and varied in
   * size, position and opacity, so neighbours merge into rounded drifts.
   * The variation comes from the cell index, so redraws look the same.
   */
  function drawGrain(index: number) {
    if (!layerCtx) return
    const x = ((index % cols) + 0.5 + (hash(index, 1) - 0.5) * 0.8) * CELL
    const y =
      (Math.floor(index / cols) + 0.5 + (hash(index, 2) - 0.5) * 0.6) * CELL
    const radius = CELL * (0.95 + hash(index, 3) * 0.75)
    layerCtx.fillStyle = color
    layerCtx.globalAlpha = 0.7 + hash(index, 4) * 0.3
    layerCtx.beginPath()
    layerCtx.arc(x * dpr, y * dpr, radius * dpr, 0, Math.PI * 2)
    layerCtx.fill()
    // A faint highlight on top catches the light
    layerCtx.fillStyle = "#fff"
    layerCtx.globalAlpha = 0.3
    layerCtx.beginPath()
    layerCtx.arc(
      x * dpr,
      (y - radius * 0.35) * dpr,
      radius * 0.55 * dpr,
      0,
      Math.PI * 2
    )
    layerCtx.fill()
    layerCtx.globalAlpha = 1
  }

  function redrawLayer() {
    if (!layerCtx) return
    layerCtx.clearRect(0, 0, layer.width, layer.height)
    settled = settled.filter((index) => snow[index] > 0)
    for (const index of settled) drawGrain(index)
    layerDirty = false
  }

  function melt() {
    let melted = false
    for (const index of settled) {
      if (snow[index] > 0 && snow[index] <= time) {
        snow[index] = 0
        melted = true
      }
    }
    if (melted) layerDirty = true
  }

  function update(delta: number) {
    const settling = config.settle && pixelsReadable
    for (const flake of flakes) {
      const before = Math.floor((flake.y + flake.r) / CELL)
      flake.y += flake.vy * config.speed * delta
      flake.x +=
        (config.wind +
          Math.sin(flake.phase + time * flake.freq) * flake.swing) *
        delta
      if (flake.x < -flake.r) flake.x += width + flake.r * 2
      else if (flake.x > width + flake.r) flake.x -= width + flake.r * 2

      if (flake.loose) {
        flake.vy = Math.min(flake.vy + GRAVITY * delta, LOOSE_MAX_FALL)
      }
      if (flake.drift) {
        flake.x += flake.drift * delta
        flake.drift *= Math.exp(-delta * 3)
      }
      if (flake.y - flake.r > height) {
        if (flake.loose) flake.r = 0
        else Object.assign(flake, spawn())
        continue
      }
      if (!settling) continue

      // Land when the flake's underside moves onto a ledge from above
      const column = Math.floor(flake.x / CELL)
      const after = Math.floor((flake.y + flake.r) / CELL)
      for (let row = before + 1; row <= after; row++) {
        if (!solid(column, row) || solid(column, row - 1)) continue
        // Brushed snow always lands; falling flakes sometimes slip past
        if (!flake.loose && Math.random() > config.stick) continue
        // Wider flakes leave more snow
        const grains = Math.max(1, Math.round(flake.r / CELL))
        for (let i = 0; i < grains; i++) {
          deposit(column + i - Math.floor(grains / 2), row - 1)
        }
        if (flake.loose) flake.r = 0
        else Object.assign(flake, spawn())
        break
      }
    }
  }

  /** Brushed grains that landed or fell out have r = 0. */
  function dropFinished() {
    if (flakes.some((flake) => flake.r === 0)) {
      flakes = flakes.filter((flake) => flake.r > 0)
    }
  }

  function render() {
    ctx!.setTransform(1, 0, 0, 1, 0, 0)
    ctx!.clearRect(0, 0, output.width, output.height)
    if (settled.length) ctx!.drawImage(layer, 0, 0)
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx!.fillStyle = color
    ctx!.globalAlpha = 0.9
    ctx!.beginPath()
    for (const flake of flakes) {
      ctx!.moveTo(flake.x + flake.r, flake.y)
      ctx!.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2)
    }
    ctx!.fill()
    ctx!.globalAlpha = 1
  }

  let raf = 0
  let lastTime = performance.now()
  let destroyed = false
  let running = false
  let visible = true

  // The site's setting, which follows the OS unless changed in the theme menu
  const motionQuery = reducedMotionQuery()
  let reducedMotion = motionQuery.matches

  function frame(now: number) {
    if (destroyed) return
    if (!visible) {
      running = false
      return
    }
    const delta = Math.min((now - lastTime) / 1000, 1 / 30)
    lastTime = now
    if (maskDirty && now - lastMaskRead > MASK_INTERVAL) {
      maskDirty = false
      lastMaskRead = now
      readMask()
    }
    if (now - lastColorRead > COLOR_INTERVAL) {
      lastColorRead = now
      readColor()
    }
    if (!reducedMotion) {
      time += delta
      update(delta)
      dropFinished()
      melt()
    }
    if (layerDirty && now - lastLayerDraw > LAYER_INTERVAL) {
      lastLayerDraw = now
      redrawLayer()
    }
    render()
    // With reduced motion, the snow is a still picture
    if (reducedMotion && !maskDirty) {
      running = false
      return
    }
    raf = requestAnimationFrame(frame)
  }

  function start() {
    if (destroyed || running || !visible) return
    running = true
    lastTime = performance.now()
    raf = requestAnimationFrame(frame)
  }

  function wake() {
    start()
  }

  let lastPointer: { x: number; y: number; at: number } | null = null

  function onPointerMove(event: PointerEvent) {
    const box = output.getBoundingClientRect()
    const px = event.clientX - box.left
    const py = event.clientY - box.top
    const previous = lastPointer
    lastPointer = { x: px, y: py, at: event.timeStamp }
    if (!config.brush || !settled.length || !previous) return

    const elapsed = Math.max(event.timeStamp - previous.at, 1)
    // Grains are flicked the way the pointer went, a bit slower than it
    const push = Math.max(
      -150,
      Math.min(((px - previous.x) / elapsed) * 250, 150)
    )
    let loose = flakes.filter((flake) => flake.loose).length

    const reach = Math.ceil(BRUSH_RADIUS / CELL)
    const cx = Math.floor(px / CELL)
    const cy = Math.floor(py / CELL)
    for (let y = cy - reach; y <= cy + reach; y++) {
      for (let x = cx - reach; x <= cx + reach; x++) {
        if (!inside(x, y) || !snow[y * cols + x]) continue
        if ((x - cx) ** 2 + (y - cy) ** 2 > reach ** 2) continue
        snow[y * cols + x] = 0
        layerDirty = true
        if (loose >= MAX_LOOSE) continue
        loose++
        // A small puff up, then it drifts down and can settle again
        flakes.push({
          x: x * CELL + CELL / 2,
          y: y * CELL + CELL / 2,
          r: CELL * random(0.45, 0.75),
          vy: random(-45, -5),
          swing: random(2, 8),
          phase: random(0, Math.PI * 2),
          freq: random(1, 2.5),
          drift: push * random(0.5, 1) + random(-15, 15),
          loose: true,
        })
      }
    }
    if (layerDirty) start()
  }

  function onPointerLeave() {
    lastPointer = null
  }

  function onMotionChange() {
    reducedMotion = motionQuery.matches
    start()
  }

  syncCanvasSize()
  start()

  motionQuery.addEventListener("change", onMotionChange)
  root.addEventListener("pointermove", onPointerMove, { passive: true })
  root.addEventListener("pointerleave", onPointerLeave)

  let resizeFrame = 0
  const resizeObserver = new ResizeObserver(() => {
    if (resizeFrame) return
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0
      syncCanvasSize()
      start()
    })
  })
  resizeObserver.observe(output)
  resizeObserver.observe(content)

  const intersection = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1]?.isIntersecting ?? true
    if (visible) start()
  })
  intersection.observe(output)

  return {
    setOptions(next) {
      if (
        !Object.entries(next).some(
          ([key, value]) => config[key as keyof SnowfallOptions] !== value
        )
      )
        return
      Object.assign(config, next)
      readColor()
      syncFlakeCount()
      layerDirty = true
      start()
    },
    resize() {
      syncCanvasSize()
      start()
    },
    destroy() {
      destroyed = true
      cancelAnimationFrame(raf)
      cancelAnimationFrame(resizeFrame)
      resizeObserver.disconnect()
      intersection.disconnect()
      motionQuery.removeEventListener("change", onMotionChange)
      root.removeEventListener("pointermove", onPointerMove)
      root.removeEventListener("pointerleave", onPointerLeave)
      if (htmlInCanvas) paintable.onpaint = null
    },
  }
}

export interface SnowfallProps extends SnowfallOptions {
  children: ReactNode
  className?: string
  style?: React.CSSProperties
}

const emptySubscribe = () => () => {}

export function Snowfall({
  children,
  className,
  style,
  ...options
}: SnowfallProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const sourceRef = useRef<HTMLCanvasElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const outputRef = useRef<HTMLCanvasElement>(null)
  const instanceRef = useRef<SnowfallInstance | null>(null)
  const [initialOptions] = useState(options)
  const [failed, setFailed] = useState(false)

  const supported = useSyncExternalStore(
    emptySubscribe,
    supportsHtmlInCanvas,
    () => false
  )
  const native = supported && !failed

  useEffect(() => {
    const root = rootRef.current
    const source = sourceRef.current
    const content = contentRef.current
    const output = outputRef.current
    if (!root || !source || !content || !output) return
    instanceRef.current = createSnowfall(
      { root, source, content, output },
      initialOptions
    )
    if (native && !instanceRef.current) setFailed(true)
    return () => {
      instanceRef.current?.destroy()
      instanceRef.current = null
    }
  }, [initialOptions, native])

  useEffect(() => {
    instanceRef.current?.setOptions(options)
  })

  return (
    <div
      ref={rootRef}
      className={className}
      style={{ position: "relative", ...style }}
    >
      <canvas
        ref={sourceRef}
        // @ts-expect-error experimental html-in-canvas attribute
        layoutsubtree="true"
        suppressHydrationWarning
        style={
          native ? { display: "block", width: "100%" } : { display: "none" }
        }
      >
        {native ? <div ref={contentRef}>{children}</div> : null}
      </canvas>
      {!native ? <div ref={contentRef}>{children}</div> : null}
      <canvas
        ref={outputRef}
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
        }}
      />
    </div>
  )
}

export default Snowfall
