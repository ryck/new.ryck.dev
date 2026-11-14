// The theme's yellows, as canvas-confetti only reads hex colours
const colors = ["#fef08a", "#facc15", "#f59e0b", "#d97706", "#ffffff"]

/**
 * Two bursts of confetti from the bottom corners. The library loads on first
 * use, and with reduced motion nothing is drawn.
 */
export async function celebrate() {
  const { default: confetti } = await import("canvas-confetti")
  const burst = (x: number, angle: number) =>
    confetti({
      particleCount: 90,
      angle,
      spread: 65,
      startVelocity: 60,
      origin: { x, y: 0.95 },
      colors,
      disableForReducedMotion: true,
    })
  await Promise.all([burst(0, 60), burst(1, 120)])
}
