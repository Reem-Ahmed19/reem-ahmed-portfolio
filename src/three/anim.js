// Shared animation state for the disc + drive tray (driven by GSAP in Cases.jsx)
export const discAnim = { t: 0 }

export const TRAY_TRAVEL = 0.62 // how far the tray slides out

/** 0 = tray closed, 1 = fully open, for the current phase + progress */
export function trayOpen(phase, t) {
  const ramp = (a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)))
  const smooth = (x) => x * x * (3 - 2 * x)
  if (phase === 'insert') {
    if (t < 0.72) return smooth(ramp(0, 0.16))
    return 1 - smooth(ramp(0.72, 0.96))
  }
  if (phase === 'eject') {
    if (t < 0.7) return smooth(ramp(0, 0.28))
    return 1 - smooth(ramp(0.72, 1))
  }
  return 0
}
