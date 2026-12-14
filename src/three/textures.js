import * as THREE from 'three'
import { PALETTE, FONTS } from '../theme'
import { drawLogo } from './screenDraw'

function canvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}

function toTexture(c) {
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

// shrink the font until `text` fits inside maxW
function fitFont(g, text, size, family, maxW, weight = '') {
  let px = size
  do {
    g.font = `${weight} ${px}px ${family}`
    px -= 2
  } while (g.measureText(text).width > maxW && px > 10)
}

function seeded(seed) {
  let s = seed >>> 0 || 1
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
}

function wrap(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ')
  let line = ''
  for (const w of words) {
    const test = line ? line + ' ' + w : w
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y)
      line = w
      y += lh
    } else line = test
  }
  if (line) ctx.fillText(line, x, y)
  return y
}

/* ── Night city behind the window ───────────────────────── */
export function makeCityTexture() {
  const [c, g] = canvas(2048, 900)
  const r = seeded(7)
  const sky = g.createLinearGradient(0, 0, 0, 900)
  sky.addColorStop(0, '#050505')
  sky.addColorStop(0.65, '#160b0d')
  sky.addColorStop(1, '#2a1216')
  g.fillStyle = sky
  g.fillRect(0, 0, 2048, 900)

  // far + near skyline
  for (const layer of [
    { n: 46, minH: 180, maxH: 520, col: '#0b0909', win: 0.18 },
    { n: 26, minH: 300, maxH: 760, col: '#060505', win: 0.3 },
  ]) {
    for (let i = 0; i < layer.n; i++) {
      const w = 40 + r() * 120
      const x = r() * 2048 - 40
      const h = layer.minH + r() * (layer.maxH - layer.minH)
      const y = 900 - h
      g.fillStyle = layer.col
      g.fillRect(x, y, w, h)
      for (let wy = y + 10; wy < 880; wy += 14) {
        for (let wx = x + 6; wx < x + w - 6; wx += 10) {
          if (r() < layer.win) {
            const p = r()
            g.fillStyle = p < 0.22 ? PALETTE.pink : p < 0.6 ? '#f3e7dc' : '#8a7f78'
            g.globalAlpha = 0.35 + r() * 0.65
            g.fillRect(wx, wy, 5, 7)
          }
        }
      }
      g.globalAlpha = 1
    }
  }
  // glowing highway light trails
  g.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 7; i++) {
    g.strokeStyle = i % 2 ? PALETTE.pink : '#ffd9c9'
    g.lineWidth = 2 + r() * 3
    g.globalAlpha = 0.5
    g.beginPath()
    const y0 = 700 + r() * 160
    g.moveTo(0, y0)
    g.bezierCurveTo(600, y0 - 80 - r() * 80, 1300, y0 + 60, 2048, y0 - 120 + r() * 60)
    g.stroke()
  }
  g.globalAlpha = 1
  g.globalCompositeOperation = 'source-over'
  return toTexture(c)
}

/* ── CD case: front cover ────────────────────────────────── */
export function makeCoverTexture(cat, index) {
  const [c, g] = canvas(760, 880)
  g.fillStyle = '#0a0a0a'
  g.fillRect(0, 0, 760, 880)

  // abstract art: concentric rings + grain
  const r = seeded(index * 97 + 3)
  const cx = 380 + (r() - 0.5) * 200
  const cy = 360 + (r() - 0.5) * 140
  for (let i = 18; i > 0; i--) {
    g.beginPath()
    g.arc(cx, cy, i * 26, 0, Math.PI * 2)
    g.fillStyle = i % 2 ? cat.accent : '#0a0a0a'
    g.globalAlpha = 0.08 + (18 - i) * 0.035
    g.fill()
  }
  g.globalAlpha = 1
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.25)'
    g.fillRect(r() * 760, r() * 880, 2, 2)
  }

  g.fillStyle = PALETTE.white
  g.font = `500 20px ${FONTS.label}`
  g.fillText('REEM AHMED', 40, 60)
  g.textAlign = 'right'
  g.fillText(String(index + 1).padStart(2, '0'), 720, 60)
  g.textAlign = 'left'

  g.fillStyle = cat.accent === PALETTE.white ? PALETTE.white : PALETTE.pink
  const lines = cat.title.split(' ')
  const longest = lines.reduce((a, b) => (b.length > a.length ? b : a), '')
  fitFont(g, longest, 104, FONTS.display, 690)
  let y = 880 - 60 - (lines.length - 1) * 118
  for (const l of lines) {
    g.fillText(l, 36, y)
    y += 118
  }
  g.fillStyle = PALETTE.white
  g.font = `500 21px ${FONTS.label}`
  g.fillText(cat.subtitle.toUpperCase(), 40, 880 - 60 - lines.length * 118 + 10)
  return toTexture(c)
}

/* ── CD case: inside of the cover (description) ─────────── */
export function makeInnerTexture(cat) {
  const [c, g] = canvas(760, 880)
  g.fillStyle = '#121212'
  g.fillRect(0, 0, 760, 880)
  g.fillStyle = PALETTE.pink
  g.font = `500 21px ${FONTS.label}`
  g.fillText('◖ REEM AHMED', 48, 72)
  g.fillStyle = PALETTE.grey
  g.textAlign = 'right'
  g.fillText(`${cat.project_count ?? 0} PROJECTS`, 712, 72)
  g.textAlign = 'left'
  g.fillStyle = PALETTE.white
  g.font = `500 44px ${FONTS.body}`
  wrap(g, cat.description, 48, 560, 650, 56)
  g.fillStyle = PALETTE.grey
  g.font = `500 20px ${FONTS.label}`
  g.fillText('INSERT DISC TO OPEN ▸', 48, 830)
  return toTexture(c)
}

/* ── CD case: spine label ────────────────────────────────── */
export function makeSpineTexture(cat, index) {
  const [c, g] = canvas(1100, 80)
  g.fillStyle = '#0c0c0c'
  g.fillRect(0, 0, 1100, 80)
  g.fillStyle = cat.accent
  g.fillRect(0, 0, 90, 80)
  g.fillStyle = '#0c0c0c'
  g.font = `500 31px ${FONTS.label}`
  g.fillText(String(index + 1).padStart(2, '0'), 22, 54)
  g.fillStyle = PALETTE.white
  fitFont(g, cat.title, 42, FONTS.display, 820)
  g.fillText(cat.title, 120, 58)
  g.fillStyle = PALETTE.grey
  g.font = `500 24px ${FONTS.label}`
  g.textAlign = 'right'
  g.fillText('R·A', 1070, 52)
  return toTexture(c)
}

/* ── The disc label ──────────────────────────────────────── */
export function makeDiscTexture(cat) {
  const S = 1024
  const [c, g] = canvas(S, S)
  const m = S / 2
  // iridescent silver base
  const grad = g.createConicGradient(0, m, m)
  ;['#d9d9d9', '#ffc9cf', '#bfbfbf', '#f3f3f3', '#ffb0b8', '#cfcfcf', '#d9d9d9'].forEach((col, i, a) =>
    grad.addColorStop(i / (a.length - 1), col),
  )
  g.fillStyle = grad
  g.beginPath()
  g.arc(m, m, m, 0, Math.PI * 2)
  g.fill()
  // printed label ring
  g.fillStyle = '#0d0d0d'
  g.beginPath()
  g.arc(m, m, m * 0.92, 0, Math.PI * 2)
  g.arc(m, m, m * 0.36, 0, Math.PI * 2, true)
  g.fill()
  g.strokeStyle = cat.accent
  g.lineWidth = 6
  for (const rr of [0.88, 0.4]) {
    g.beginPath()
    g.arc(m, m, m * rr, 0, Math.PI * 2)
    g.stroke()
  }
  g.fillStyle = cat.accent === PALETTE.white ? PALETTE.white : PALETTE.pink
  g.textAlign = 'center'
  fitFont(g, cat.title, 92, FONTS.display, m * 1.2)
  g.fillText(cat.title, m, m - m * 0.48)
  g.fillStyle = PALETTE.white
  g.font = `500 32px ${FONTS.label}`
  g.fillText('REEM AHMED · PORTFOLIO DISC', m, m + m * 0.62)
  // hub
  g.fillStyle = '#e6e6e6'
  g.beginPath()
  g.arc(m, m, m * 0.24, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = '#000'
  g.beginPath()
  g.arc(m, m, m * 0.08, 0, Math.PI * 2)
  g.fill()
  return toTexture(c)
}

/* ── Small labels on the computer ────────────────────────── */
export function makeLabelTexture(text, { w = 512, h = 128, bg = null, fg = PALETTE.grey, font } = {}) {
  const [c, g] = canvas(w, h)
  if (bg) {
    g.fillStyle = bg
    g.fillRect(0, 0, w, h)
  }
  g.fillStyle = fg
  g.font = font || `500 ${h * 0.4}px ${FONTS.label}`
  g.textBaseline = 'middle'
  g.fillText(text, h * 0.2, h / 2)
  return toTexture(c)
}

/* ── RA logo badge on the computer's front ─────────────── */
export function makeBrandTexture() {
  const [c, g] = canvas(512, 96)
  drawLogo(g, 8, 14, 68, '#8b857c')
  g.fillStyle = '#8b857c'
  g.font = `600 34px ${FONTS.label}`
  g.textBaseline = 'middle'
  g.fillText('REEM 95', 112, 50)
  return toTexture(c)
}
