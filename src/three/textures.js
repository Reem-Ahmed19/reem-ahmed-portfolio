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

/* ── The folders on the desk: same ink-and-paper look as the VR room ── */
export const INK = '#1c1114'
export const PAPER = '#fff3ef'
export const LOOKS = [
  { bg: '#ff98a2', dot: '#ff7f8c', side: '#d9606f', fg: INK, tag: INK, tagFg: '#ff98a2' },
  { bg: PAPER, dot: '#ffd3d8', side: '#d9b9b6', fg: INK, tag: '#ff98a2', tagFg: INK },
  { bg: '#37262c', dot: '#4d3740', side: '#1f1418', fg: '#ff98a2', tag: '#ff98a2', tagFg: INK },
  { bg: '#ff5f73', dot: '#ff7f8c', side: '#b93347', fg: INK, tag: PAPER, tagFg: INK },
]
export const lookOf = (index) => LOOKS[index % LOOKS.length]

function pill(g, x, y, w, h, r, fill, line = 0) {
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  if (fill) {
    g.fillStyle = fill
    g.fill()
  }
  if (line) {
    g.lineWidth = line
    g.strokeStyle = INK
    g.stroke()
  }
}

// printed dots that get smaller from one corner
function halftone(g, w, h, color, fromTop = false) {
  g.fillStyle = color
  for (let y = 0; y < h / 34; y++) {
    for (let x = 0; x < w / 40 + 1; x++) {
      const r = 19 - (x + y) * 0.82
      if (r < 1.5) continue
      g.beginPath()
      g.arc(w - x * 40 - (y % 2) * 20, fromTop ? y * 34 : h - y * 34, r, 0, Math.PI * 2)
      g.fill()
    }
  }
}

/* front of a folder: a big title you can read from the other side of the desk */
export function makeCoverTexture(cat, index) {
  const W = 760
  const H = 880
  const L = lookOf(index)
  const [c, g] = canvas(W, H)
  g.fillStyle = L.bg
  g.fillRect(0, 0, W, H)
  halftone(g, W, H, L.dot)
  pill(g, 34, 34, W - 68, H - 68, 52, null, 11)

  // number tag and logo
  pill(g, 74, 76, 214, 78, 39, L.tag)
  g.fillStyle = L.tagFg
  g.font = `700 38px ${FONTS.label}`
  g.fillText(`DISC ${index + 1}`, 108, 129)
  drawLogo(g, W - 168, 72, 88, L.fg)

  g.fillStyle = L.fg
  fitFont(g, cat.title, 300, FONTS.display, W - 150)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(cat.title, W / 2, 440)
  g.textBaseline = 'alphabetic'

  // the pen line under the title
  g.strokeStyle = L.bg === PAPER ? '#ff5f73' : L.fg
  g.lineWidth = 13
  g.lineCap = g.lineJoin = 'round'
  g.beginPath()
  for (let i = 0; i <= 12; i++) g[i ? 'lineTo' : 'moveTo'](W / 2 - 192 + i * 32, 620 + (i % 2) * 20)
  g.stroke()

  g.fillStyle = L.fg
  g.font = `600 43px ${FONTS.label}`
  g.fillText(cat.subtitle, W / 2, 740)
  g.font = `600 34px ${FONTS.label}`
  g.globalAlpha = 0.8
  if (cat.project_count) g.fillText(`${cat.project_count} projects`, W / 2, 794)
  return toTexture(c)
}

/* inside of the cover: a sheet of paper with the description */
export function makeInnerTexture(cat, index) {
  const W = 760
  const H = 880
  const [c, g] = canvas(W, H)
  g.fillStyle = PAPER
  g.fillRect(0, 0, W, H)
  halftone(g, W, H, '#ffd3d8', true)
  pill(g, 34, 34, W - 68, H - 68, 52, null, 11)
  g.fillStyle = INK
  fitFont(g, cat.title, 120, FONTS.display, 540)
  g.fillText(cat.title, 78, 190)
  g.fillStyle = '#3a262b'
  g.font = `500 44px ${FONTS.body}`
  wrap(g, cat.description, 80, 290, 600, 62)
  pill(g, 76, 710, 470, 88, 30, lookOf(index).side)
  pill(g, 76, 696, 470, 88, 30, '#ff98a2', 9)
  g.fillStyle = INK
  g.font = `700 35px ${FONTS.label}`
  g.fillText('Insert disc to open', 116, 752)
  return toTexture(c)
}

/* the keyboard key a folder stands on */
export function makeKeyTexture(index) {
  const [c, g] = canvas(512, 256)
  g.fillStyle = PAPER
  g.fillRect(0, 0, 512, 256)
  pill(g, 14, 14, 484, 228, 44, null, 7)
  g.fillStyle = INK
  g.font = `150px ${FONTS.display}`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(String(index + 1), 256, 138)
  return toTexture(c)
}

/* the disc: coloured label, shiny rainbow edge */
export function makeDiscTexture(cat, index = 0) {
  const S = 1024
  const m = S / 2
  const L = lookOf(index)
  const [c, g] = canvas(S, S)
  const foil = g.createConicGradient(0, m, m)
  ;['#ffd9df', '#ffb0c4', '#c9b6ff', '#a9e4ff', '#c6ffe0', '#fff3b0', '#ffc4a8', '#ffd9df', '#c9b6ff', '#a9e4ff', '#fff3b0', '#ffb0c4', '#ffd9df'].forEach(
    (col, i, a) => foil.addColorStop(i / (a.length - 1), col),
  )
  const ring = (r, fill, line = 0) => {
    g.beginPath()
    g.arc(m, m, r, 0, Math.PI * 2)
    g.fillStyle = fill
    g.fill()
    if (line) {
      g.lineWidth = line
      g.strokeStyle = INK
      g.stroke()
    }
  }
  ring(m, INK)
  ring(m - 16, foil)
  ring(m * 0.8, L.bg, 10)
  g.fillStyle = L.fg
  g.textAlign = 'center'
  fitFont(g, cat.title, 190, FONTS.display, m * 1.16)
  g.fillText(cat.title, m, m - m * 0.33)
  g.font = `600 44px ${FONTS.label}`
  g.fillText(`DISC ${index + 1}`, m, m + m * 0.47)
  g.font = `500 32px ${FONTS.label}`
  g.fillText(cat.subtitle, m, m + m * 0.58)
  ring(m * 0.27, foil, 10)
  ring(m * 0.1, INK)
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

/* ── logo badge on the computer's front ─────────────── */
export function makeBrandTexture() {
  const [c, g] = canvas(512, 96)
  drawLogo(g, 14, 14, 68, '#c98b92')
  g.fillStyle = '#8b857c'
  g.font = `600 34px ${FONTS.label}`
  g.textBaseline = 'middle'
  g.fillText('REEM 95', 112, 50)
  return toTexture(c)
}
