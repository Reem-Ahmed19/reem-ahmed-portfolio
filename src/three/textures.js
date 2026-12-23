import * as THREE from 'three'
import { PALETTE, FONTS } from '../theme'
import { drawLogo } from './screenDraw'
import { NIGHT } from './ink'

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

/* ── The night outside: a skyline of books and pencils, a CD for a moon ── */
const inkBox = (g, x, y, w, h, r, fill, line = 7) => {
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fillStyle = fill
  g.fill()
  g.lineWidth = line
  g.strokeStyle = NIGHT.ink
  g.stroke()
}
const dots = (g, w, h, step, size, color) => {
  g.fillStyle = color
  for (let y = 0; y * step * 0.86 < h; y++)
    for (let x = 0; x * step < w + step; x++) {
      const r = size(x * step, y * step * 0.86)
      if (r < 0.7) continue
      g.beginPath()
      g.arc(x * step + (y % 2) * step * 0.5, y * step * 0.86, r, 0, Math.PI * 2)
      g.fill()
    }
}

export function makeCityTexture() {
  const W = 2048
  const H = 900
  const [c, g] = canvas(W, H)
  const r = seeded(11)
  const sky = g.createLinearGradient(0, 0, 0, H)
  sky.addColorStop(0, '#1a0a1c')
  sky.addColorStop(0.55, '#3a1530')
  sky.addColorStop(1, '#6d2a45')
  g.fillStyle = sky
  g.fillRect(0, 0, W, H)
  dots(g, W, H, 34, (x, y) => 1.5 + (y / H) * 11, 'rgba(255,120,145,.13)')
  for (let i = 0; i < 46; i++) {
    g.fillStyle = r() < 0.4 ? '#ffd9c9' : '#ff98a2'
    g.globalAlpha = 0.4 + r() * 0.6
    const s = 1.6 + r() * 2.6
    g.beginPath()
    g.arc(r() * W, r() * 420, s, 0, Math.PI * 2)
    g.fill()
  }
  g.globalAlpha = 1

  // the moon is a disc
  const mx = 1440
  const my = 250
  const halo = g.createRadialGradient(mx, my, 60, mx, my, 330)
  halo.addColorStop(0, 'rgba(255,152,162,.45)')
  halo.addColorStop(1, 'rgba(255,152,162,0)')
  g.fillStyle = halo
  g.fillRect(mx - 340, my - 250, 680, 680)
  const foil = g.createConicGradient(0.4, mx, my)
  ;['#d98a9b', '#a78bd0', '#7fb2d6', '#9fd6b8', '#d9cc86', '#dd9a80', '#d98a9b', '#a78bd0', '#d9cc86', '#d98a9b'].forEach((k, i, a) => foil.addColorStop(i / (a.length - 1), k))
  const ring = (rad, fill, line = 7) => {
    g.beginPath()
    g.arc(mx, my, rad, 0, Math.PI * 2)
    g.fillStyle = fill
    g.fill()
    g.lineWidth = line
    g.strokeStyle = NIGHT.ink
    g.stroke()
  }
  ring(128, foil)
  ring(98, '#ff98a2', 5)
  g.save()
  g.translate(mx, my)
  g.rotate(-0.22)
  g.fillStyle = NIGHT.ink
  g.textAlign = 'center'
  g.font = `52px ${FONTS.display}`
  g.fillText('REEM', 0, -36)
  g.restore()
  ring(29, foil, 5)
  ring(11, NIGHT.ink, 0)

  const cloud = (x, y, k, fill) => {
    const parts = [[0, 0, 46], [52, -20, 58], [112, 2, 44], [58, 16, 50]]
    for (const grow of [7, 0]) {
      g.fillStyle = grow ? NIGHT.ink : fill
      for (const [a, b, q] of parts) {
        g.beginPath()
        g.arc(x + a * k, y + b * k, q * k + grow, 0, Math.PI * 2)
        g.fill()
      }
    }
  }
  cloud(250, 210, 0.9, '#5a2540')
  cloud(1640, 330, 0.75, '#6b2c47')
  cloud(880, 150, 0.6, '#4b1f38')

  // far row: plain blocks
  for (let x = -30; x < W; ) {
    const w = 70 + r() * 90
    const h = 230 + r() * 210
    inkBox(g, x, H - h, w, h + 40, 12, r() < 0.5 ? '#451c34' : '#52223c', 6)
    x += w + 6
  }
  // near row: books with her skills on the spine, pencils in between
  const words = ['UX', 'FIGMA', 'REACT', 'BRANDING', 'UI DESIGN', 'RESEARCH', 'CODING', 'LOGOS', 'MOTION', 'AI TOOLS', 'CSS', 'WIREFRAMES', 'VR', 'PHOTOSHOP', 'TYPE']
  const tones = [['#7d3350', '#ff98a2'], ['#2a1220', '#ff98a2'], ['#a8475c', '#1c0d14'], ['#5c2640', '#ffd9cf'], ['#c25a6c', '#1c0d14'], ['#341628', '#ff7f8c']]
  let k = 0
  for (let x = 10; x < W - 40; ) {
    if (k % 4 === 3) {
      const h = 330 + r() * 120
      const w = 44
      g.beginPath()
      g.moveTo(x, H - h)
      g.lineTo(x + w / 2, H - h - 74)
      g.lineTo(x + w, H - h)
      g.closePath()
      g.fillStyle = '#d9a48f'
      g.fill()
      g.lineWidth = 7
      g.strokeStyle = NIGHT.ink
      g.stroke()
      g.fillStyle = NIGHT.ink
      g.beginPath()
      g.moveTo(x + w / 2 - 8, H - h - 48)
      g.lineTo(x + w / 2, H - h - 74)
      g.lineTo(x + w / 2 + 8, H - h - 48)
      g.fill()
      inkBox(g, x, H - h, w, h + 40, 4, k % 8 === 3 ? '#c25a6c' : '#b98142')
      g.fillStyle = 'rgba(0,0,0,.22)'
      g.fillRect(x + w * 0.62, H - h + 4, w * 0.3, h)
      x += w + 16
    } else {
      const w = 96 + r() * 62
      const h = 300 + r() * 270
      const [bg, fg] = tones[Math.floor(r() * tones.length)]
      inkBox(g, x, H - h, w, h + 40, 14, bg)
      g.fillStyle = fg
      g.globalAlpha = 0.85
      g.fillRect(x + 4, H - h + 26, w - 8, 9)
      g.globalAlpha = 1
      // lit windows down one side
      for (let y = H - h + 54; y < H - 20; y += 30) {
        if (r() < 0.6) {
          g.fillStyle = r() < 0.5 ? '#ffc98a' : '#ff98a2'
          g.globalAlpha = 0.55 + r() * 0.45
          g.beginPath()
          g.roundRect(x + 12, y, 13, 17, 3)
          g.fill()
        }
      }
      g.globalAlpha = 1
      g.save()
      g.translate(x + w * 0.62, H - h + 58)
      g.rotate(Math.PI / 2)
      g.fillStyle = fg
      fitFont(g, words[k % words.length], w * 0.5, FONTS.display, h - 90)
      g.textBaseline = 'middle'
      g.fillText(words[k % words.length], 0, 0)
      g.restore()
      x += w + 9
    }
    k++
  }
  return toTexture(c)
}

/* the wall, printed with dots, with a hole for the window */
export function makeWallTexture(hole) {
  const [c, g] = canvas(2048, 1024)
  g.fillStyle = NIGHT.wall
  g.fillRect(0, 0, 2048, 1024)
  dots(g, 2048, 1024, 30, (x, y) => 2.5 + 7.5 * Math.max(0, 1 - Math.hypot((x - 1024) / 900, (y - 620) / 560)), NIGHT.wallDot)
  g.clearRect(hole[0] * 2048, hole[1] * 1024, hole[2] * 2048, hole[3] * 1024)
  return toTexture(c)
}

/* the desk is a cutting mat */
export function makeDeskTexture() {
  const W = 2048
  const H = 830
  const [c, g] = canvas(W, H)
  g.fillStyle = NIGHT.desk
  g.fillRect(0, 0, W, H)
  dots(g, W, H, 26, (x, y) => 6.5 * Math.max(0, 1 - Math.hypot((x - 420) / 760, (y - 330) / 520)), '#45202f')
  const step = 61
  for (let x = 0, i = 0; x < W; x += step, i++) {
    g.fillStyle = NIGHT.deskLine
    g.globalAlpha = i % 4 ? 0.38 : 0.95
    g.fillRect(x, 0, i % 4 ? 2 : 3.5, H)
  }
  for (let y = 0, i = 0; y < H; y += step, i++) {
    g.globalAlpha = i % 4 ? 0.38 : 0.95
    g.fillRect(0, y, W, i % 4 ? 2 : 3.5)
  }
  g.globalAlpha = 1
  return toTexture(c)
}

/* a page of her notebook: a wireframe and a note */
export function makeNoteTexture() {
  const [c, g] = canvas(720, 880)
  g.fillStyle = '#4b2937'
  g.fillRect(0, 0, 720, 880)
  g.strokeStyle = 'rgba(255,152,162,.16)'
  g.lineWidth = 3
  for (let y = 90; y < 880; y += 50) {
    g.beginPath()
    g.moveTo(0, y)
    g.lineTo(720, y)
    g.stroke()
  }
  g.fillStyle = '#ff98a2'
  g.font = `92px ${FONTS.display}`
  g.fillText('IDEAS', 110, 140)
  g.strokeStyle = '#ffe0da'
  g.lineWidth = 8
  g.lineJoin = g.lineCap = 'round'
  const box = (x, y, w, h, r = 18) => {
    g.beginPath()
    g.roundRect(x, y, w, h, r)
    g.stroke()
  }
  box(110, 200, 230, 400, 34)
  box(138, 250, 174, 120)
  g.beginPath()
  g.moveTo(138, 370)
  g.lineTo(210, 300)
  g.lineTo(250, 340)
  g.lineTo(312, 280)
  g.moveTo(140, 420)
  g.lineTo(306, 420)
  g.moveTo(140, 460)
  g.lineTo(260, 460)
  g.stroke()
  box(158, 510, 134, 48, 24)
  g.strokeStyle = '#ff98a2'
  g.beginPath()
  g.moveTo(390, 390)
  g.bezierCurveTo(450, 330, 490, 450, 560, 380)
  g.moveTo(530, 352)
  g.lineTo(562, 380)
  g.lineTo(536, 414)
  g.stroke()
  drawLogo(g, 440, 470, 150, '#ff98a2')
  g.fillStyle = '#ffe0da'
  g.font = `600 40px ${FONTS.label}`
  g.fillText('make it playful', 110, 740)
  return toTexture(c)
}

/* mouse pad */
export function makePadTexture() {
  const [c, g] = canvas(640, 512)
  g.fillStyle = '#25131c'
  g.fillRect(0, 0, 640, 512)
  dots(g, 640, 512, 30, (x, y) => Math.max(0, 9 - (640 - x + 512 - y) * 0.011), '#3f2130')
  pill(g, 24, 24, 592, 464, 46, null, 9, '#ff98a2')
  drawLogo(g, 64, 340, 100, '#ff98a2')
  return toTexture(c)
}

/* the letters on the keyboard, one picture for all keys */
export const KEY_ROWS = ['1234567890-=←', '⇥QWERTYUIOP[]↵', '⇪ASDFGHJKL;ʼ#', '⇧ZXCVBNM,./⇧↑']
export function makeLegendTexture(spots, w, h) {
  const k = 1100 / w
  const [c, g] = canvas(1100, Math.round(h * k))
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `700 32px ${FONTS.label}`
  for (const { x, z, text, color } of spots) {
    g.fillStyle = color
    g.fillText(text, (x + w / 2) * k, (z + h / 2) * k)
  }
  return toTexture(c)
}

/* ── The folders on the desk: same ink-and-paper look as the VR room ── */
export const INK = '#1c1114'
export const PAPER = '#fff3ef'
// night colours: only the letters are light
export const LOOKS = [
  { bg: '#ff98a2', dot: '#ff7f8c', side: '#c9596a', back: '#a84a5a', fg: INK, tag: INK, tagFg: '#ff98a2' },
  { bg: '#5d3543', dot: '#6f4252', side: '#3d222d', back: '#4a2a36', fg: '#ffe9e4', tag: '#ff98a2', tagFg: INK },
  { bg: '#2c1721', dot: '#40222f', side: '#1b0d14', back: '#3a1f2b', fg: '#ff98a2', tag: '#ff98a2', tagFg: INK },
  { bg: '#ff5f73', dot: '#ff7f8c', side: '#b03247', back: '#8f2b3d', fg: INK, tag: INK, tagFg: '#ff98a2' },
]
export const lookOf = (index) => LOOKS[index % LOOKS.length]

function pill(g, x, y, w, h, r, fill, line = 0, ink = INK) {
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  if (fill) {
    g.fillStyle = fill
    g.fill()
  }
  if (line) {
    g.lineWidth = line
    g.strokeStyle = ink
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
  pill(g, 34, 34, W - 68, H - 68, 52, null, 11, index % 4 === 1 || index % 4 === 2 ? L.fg : INK)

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
  g.strokeStyle = index % 4 === 1 ? '#ff98a2' : L.fg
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

/* inside of the cover: a dark page with the description */
export function makeInnerTexture(cat, index) {
  const W = 760
  const H = 880
  const [c, g] = canvas(W, H)
  g.fillStyle = '#331c27'
  g.fillRect(0, 0, W, H)
  halftone(g, W, H, '#4a2836', true)
  pill(g, 34, 34, W - 68, H - 68, 52, null, 11, '#ff98a2')
  g.fillStyle = '#ff98a2'
  fitFont(g, cat.title, 120, FONTS.display, 540)
  g.fillText(cat.title, 78, 190)
  g.fillStyle = '#ffe9e4'
  g.font = `500 44px ${FONTS.body}`
  wrap(g, cat.description, 80, 290, 600, 62)
  pill(g, 76, 710, 470, 88, 30, lookOf(index).side === '#1b0d14' ? '#b03247' : '#c9596a')
  pill(g, 76, 696, 470, 88, 30, '#ff98a2', 9)
  g.fillStyle = INK
  g.font = `700 35px ${FONTS.label}`
  g.fillText('Insert disc to open', 116, 752)
  return toTexture(c)
}

/* the keyboard key a folder stands on */
export function makeKeyTexture(index) {
  const [c, g] = canvas(512, 256)
  g.fillStyle = NIGHT.body
  g.fillRect(0, 0, 512, 256)
  pill(g, 14, 14, 484, 228, 44, null, 7)
  g.fillStyle = '#ffe9e4'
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
  drawLogo(g, 14, 14, 68, NIGHT.ink)
  g.fillStyle = NIGHT.ink
  g.font = `52px ${FONTS.display}`
  g.textBaseline = 'middle'
  g.fillText('REEM 95', 104, 52)
  return toTexture(c)
}
