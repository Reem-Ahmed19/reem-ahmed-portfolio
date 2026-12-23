import { PALETTE, FONTS } from '../theme'
import { LOGO_D } from '../components/ui/Logo'

// Everything shown on the CRT is drawn here with the 2D canvas API.
// Edit the text in this file to change what the little OS says.

// night colours of the little computer
const C = {
  ink: '#14090f',
  back: '#2a1420',
  dot: '#43202f',
  bar: '#ff98a2',
  win: '#4a2737',
  winDark: '#371b28',
  text: '#ffe9e4',
  soft: '#d99aa3',
  pink: '#ff98a2',
  hot: '#ff5f73',
}

export const SCREEN_PX = { w: 1024, h: 786 }

// the logo mark (same shape as components/ui/Logo.jsx), drawn with canvas
const LOGO_SHAPE = new Path2D(LOGO_D)
// the mark's box inside its own coordinates: x 41..186, y 41..189
export function drawLogo(g, x, y, h, color = PALETTE.pink) {
  const s = h / 148
  g.save()
  g.translate(x, y)
  g.scale(s, s)
  g.translate(-41, -41)
  g.fillStyle = color
  g.fill(LOGO_SHAPE)
  g.restore()
}

// shrink a font until the text fits in maxW
function fit(g, text, size, family, maxW) {
  let px = size
  g.font = `${px}px ${family}`
  while (g.measureText(text).width > maxW && px > 10) {
    px -= 2
    g.font = `${px}px ${family}`
  }
}

// a round shape with an ink line
function inked(g, x, y, w, h, r, fill, line = 5) {
  roundRect(g, x, y, w, h, r)
  g.fillStyle = fill
  g.fill()
  if (!line) return
  g.lineWidth = line
  g.strokeStyle = C.ink
  g.stroke()
}

// printed dots that fade in towards the bottom, painted once
let wallpaper
function drawWallpaper(g, W, H) {
  if (!wallpaper) {
    wallpaper = document.createElement('canvas')
    wallpaper.width = W
    wallpaper.height = H
    const c = wallpaper.getContext('2d')
    c.fillStyle = C.back
    c.fillRect(0, 0, W, H)
    c.fillStyle = C.dot
    for (let y = 0; y < H + 20; y += 22)
      for (let x = (y / 22) % 2 ? 13 : 0; x < W + 20; x += 26) {
        const k = y / H
        c.beginPath()
        c.arc(x, y, 1 + 9 * k * k, 0, Math.PI * 2)
        c.fill()
      }
  }
  g.drawImage(wallpaper, 0, 0)
}

function menuBar(g, W) {
  g.fillStyle = C.bar
  g.fillRect(0, 0, W, 48)
  g.fillStyle = C.ink
  g.fillRect(0, 48, W, 5)
  g.font = `600 22px ${FONTS.label}`
  drawLogo(g, 18, 9, 30, C.ink)
  g.fillStyle = C.ink
  g.fillText('File   Edit   View   Disc   Help', 68, 33)
  const d = new Date()
  g.textAlign = 'right'
  g.fillText(
    `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`,
    W - 20,
    33,
  )
  g.textAlign = 'left'
}

function desktopIcons(g, W, H) {
  g.font = `600 18px ${FONTS.label}`
  g.textAlign = 'center'
  // hard disk
  inked(g, W - 122, 84, 76, 52, 13, C.pink)
  inked(g, W - 109, 112, 50, 9, 4, C.ink, 0)
  g.fillStyle = C.hot
  g.beginPath()
  g.arc(W - 62, 99, 4.5, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = C.text
  g.fillText('Reem HD', W - 84, 164)
  // trash
  inked(g, W - 109, H - 142, 50, 62, 10, C.win)
  inked(g, W - 117, H - 152, 66, 15, 7, C.pink)
  g.fillStyle = C.soft
  for (let i = 0; i < 3; i++) g.fillRect(W - 97 + i * 11, H - 128, 4, 36)
  g.fillStyle = C.text
  g.fillText('Trash', W - 84, H - 50)
  g.textAlign = 'left'
}

function windowFrame(g, x, y, w, h, title) {
  inked(g, x + 12, y + 14, w, h, 26, C.ink, 0)
  inked(g, x, y, w, h, 26, C.win, 6)
  // title bar
  g.save()
  roundRect(g, x + 3, y + 3, w - 6, h - 6, 23)
  g.clip()
  g.fillStyle = C.pink
  g.fillRect(x, y, w, 56)
  g.fillStyle = C.ink
  g.fillRect(x, y + 56, w, 6)
  g.restore()
  ;[C.hot, '#f2c063', C.text].forEach((k, i) => {
    g.beginPath()
    g.arc(x + 34 + i * 29, y + 30, 9.5, 0, Math.PI * 2)
    g.fillStyle = k
    g.fill()
    g.lineWidth = 4
    g.strokeStyle = C.ink
    g.stroke()
  })
  g.font = `32px ${FONTS.display}`
  g.fillStyle = C.ink
  g.textAlign = 'center'
  g.fillText(title, x + w / 2, y + 41)
  g.textAlign = 'left'
}

function discIcon(g, cx, cy, r, mark, spin = 0) {
  g.save()
  g.translate(cx, cy)
  g.rotate(spin)
  const ring = (q, fill) => {
    g.beginPath()
    g.arc(0, 0, q, 0, Math.PI * 2)
    g.fillStyle = fill
    g.fill()
    g.lineWidth = 5
    g.strokeStyle = C.ink
    g.stroke()
  }
  ring(r, C.pink)
  // two shiny slices
  g.fillStyle = 'rgba(255,240,236,.55)'
  for (const a of [0.5, 0.5 + Math.PI]) {
    g.beginPath()
    g.moveTo(0, 0)
    g.arc(0, 0, r - 4, a, a + 0.5)
    g.closePath()
    g.fill()
  }
  ring(r * 0.42, C.winDark)
  g.restore()
  if (mark) {
    g.fillStyle = C.pink
    g.font = `${r * 0.6}px ${FONTS.display}`
    g.textAlign = 'center'
    g.fillText(mark, cx, cy + r * 0.21)
    g.textAlign = 'left'
  }
}

function scanlines(g, W, H, t) {
  g.fillStyle = 'rgba(10,2,6,0.1)'
  for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 2)
  // rolling bright band
  const by = ((t * 120) % (H + 200)) - 100
  const grad = g.createLinearGradient(0, by - 60, 0, by + 60)
  grad.addColorStop(0, 'rgba(255,255,255,0)')
  grad.addColorStop(0.5, 'rgba(255,255,255,0.05)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, by - 60, W, 120)
  // vignette
  const v = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.85)
  v.addColorStop(0, 'rgba(0,0,0,0)')
  v.addColorStop(1, 'rgba(12,3,8,0.5)')
  g.fillStyle = v
  g.fillRect(0, 0, W, H)
}

/**
 * @param g       2D context
 * @param s       { phase, t, phaseT, boot (0..1), cat, count }
 */
export function drawScreen(g, s) {
  const { w: W, h: H } = SCREEN_PX
  const { phase, t, phaseT, cat, count } = s
  g.textBaseline = 'alphabetic'

  if (phase === 'boot' && phaseT < 0.7) {
    // CRT power-on: a bright line that opens up into the picture
    g.fillStyle = '#000'
    g.fillRect(0, 0, W, H)
    const u = Math.min(1, phaseT / 0.7)
    const lineH = Math.max(3, H * Math.pow(u, 3))
    const lineW = W * Math.min(1, u * 3)
    const glow = g.createLinearGradient(0, H / 2 - lineH, 0, H / 2 + lineH)
    glow.addColorStop(0, 'rgba(255,255,255,0)')
    glow.addColorStop(0.5, `rgba(255,240,242,${1 - u * 0.4})`)
    glow.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = glow
    g.fillRect((W - lineW) / 2, H / 2 - lineH, lineW, lineH * 2)
    return
  }

  if (phase === 'boot') {
    drawWallpaper(g, W, H)
    const bw = 600
    const bh = 180
    const x = (W - bw) / 2
    const y = H / 2 - bh / 2 - 20
    inked(g, x + 12, y + 14, bw, bh, 30, C.ink, 0)
    inked(g, x, y, bw, bh, 30, C.win, 7)
    drawLogo(g, x + 36, y + 32, 58, C.pink)
    g.fillStyle = C.text
    fit(g, "Welcome to Reem's Desk", 46, FONTS.display, bw - 160)
    g.fillText("Welcome to Reem's Desk", x + 116, y + 76)
    // progress
    inked(g, x + 36, y + 112, bw - 72, 38, 19, C.winDark, 5)
    if (s.boot > 0.04) inked(g, x + 42, y + 118, (bw - 84) * s.boot, 26, 13, C.pink, 0)
    g.fillStyle = C.soft
    g.font = `600 23px ${FONTS.label}`
    g.textAlign = 'center'
    g.fillText(s.boot < 1 ? 'Starting up…' : 'Ready.', W / 2, y + bh + 62)
    g.textAlign = 'left'
    scanlines(g, W, H, t)
    return
  }

  if (phase === 'reading') {
    drawWallpaper(g, W, H)
    // comic rays turning around a spinning disc
    g.save()
    g.translate(W / 2, H / 2 - 50)
    g.rotate(t * 0.5)
    g.fillStyle = 'rgba(255,95,115,.2)'
    for (let i = 0; i < 12; i++) {
      g.rotate(Math.PI / 6)
      g.beginPath()
      g.moveTo(0, 0)
      g.lineTo(900, -110)
      g.lineTo(900, 110)
      g.fill()
    }
    g.restore()
    discIcon(g, W / 2, H / 2 - 50, 150 + Math.sin(t * 9) * 5, '', t * 7)
    const dots = '.'.repeat(1 + (Math.floor(t * 3) % 3))
    inked(g, W / 2 - 220, H / 2 + 156, 440, 84, 30, C.ink, 0)
    inked(g, W / 2 - 220, H / 2 + 146, 440, 80, 30, C.pink, 6)
    g.fillStyle = C.ink
    g.font = `40px ${FONTS.display}`
    g.textAlign = 'center'
    g.fillText(`Reading disc${dots}`, W / 2, H / 2 + 200)
    g.textAlign = 'left'
    scanlines(g, W, H, t)
    return
  }

  if ((phase === 'ready' || phase === 'zoom' || phase === 'inside') && cat) {
    drawFolderScreen(g, W, H, cat, s.readyT ?? phaseT, t)
    scanlines(g, W, H, t)
    return
  }

  // desktop (desk / case / insert / eject)
  drawWallpaper(g, W, H)
  menuBar(g, W)
  desktopIcons(g, W, H)

  const ww = 690
  const wh = 350
  const x = (W - ww) / 2 - 36
  const y = 180
  windowFrame(g, x, y, ww, wh, "Reem's Cases")
  const busy = phase === 'insert' || phase === 'eject'
  discIcon(g, x + 120, y + 200, 76, busy ? '' : '?', busy ? t * 5 : Math.sin(t * 1.3) * 0.35)
  const tx = x + 232
  g.fillStyle = C.text
  g.font = `600 30px ${FONTS.label}`
  if (phase === 'insert') {
    g.fillText('Disc detected…', tx, y + 170)
    g.fillStyle = C.pink
    g.font = `44px ${FONTS.display}`
    g.fillText(cat ? cat.title : '', tx, y + 224)
  } else if (phase === 'eject') {
    g.fillText('Ejecting disc…', tx, y + 190)
  } else {
    fit(g, 'No disc in the drive', 40, FONTS.display, ww - 262)
    g.fillText('No disc in the drive', tx, y + 142)
    g.font = `500 28px ${FONTS.label}`
    g.fillStyle = C.soft
    g.fillText('Pick a CD from the desk', tx, y + 190)
    g.fillText('to open a category.', tx, y + 228)
  }
  // the pill at the bottom
  const picked = phase === 'case' && cat
  const label = picked ? `${cat.title} selected` : `${count} discs available`
  g.font = `600 25px ${FONTS.label}`
  const lw = g.measureText(label).width + 48
  inked(g, tx, y + 262, lw, 52, 24, picked ? C.pink : C.winDark, 5)
  g.fillStyle = picked ? C.ink : C.pink
  g.fillText(label, tx + 24, y + 297)
  scanlines(g, W, H, t)
}


/* ── the disc opens as a glass folder that fills with files ── */
const FILE_ARTS = [
  ['#5d3543', '#ff98a2', '#ffd9cf'],
  ['#ff5f73', '#ff98a2', '#6b2f47'],
  ['#efefef', '#ffd2d7', '#ff7d8e'],
]
function roundRect(g, x, y, w, h, r) {
  g.beginPath()
  g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h)
}
function drawFolderScreen(g, W, H, cat, rt, t) {
  // background: printed dots with a pink glow
  drawWallpaper(g, W, H)
  const glow = g.createRadialGradient(W / 2, H * 0.55, 10, W / 2, H / 2, W * 0.6)
  glow.addColorStop(0, 'rgba(255,95,115,0.4)')
  glow.addColorStop(1, 'rgba(255,95,115,0)')
  g.fillStyle = glow
  g.fillRect(0, 0, W, H)

  const appear = Math.min(1, rt / 0.35)
  const fw = 520
  const fh = 400
  const fx = (W - fw) / 2
  const fy = H / 2 - fh / 2 + 10 + (1 - appear) * 30
  g.globalAlpha = appear

  // back panel + tab
  inked(g, fx + 14, fy, fw * 0.38, 70, 22, '#a84a5a', 7)
  inked(g, fx + 14, fy + 26, fw - 28, fh - 52, 24, '#a84a5a', 7)

  // files drop in one by one
  const slots = [
    [fx + 40, fy + 20, 300, 170, -0.03],
    [fx + 190, fy + 44, 290, 170, 0.03],
    [fx + 70, fy + 90, 300, 150, 0.0],
  ]
  slots.forEach(([x, y, w, h, r], i) => {
    const start = 0.25 + i * 0.28
    const u = Math.min(1, Math.max(0, (rt - start) / 0.45))
    if (u <= 0) return
    const back = 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2) // ease back-out
    const dy = (1 - back) * -420
    g.save()
    g.translate(x + w / 2, y + h / 2 + dy)
    g.rotate(r + (1 - u) * (i % 2 ? 0.4 : -0.4))
    const c = FILE_ARTS[i]
    const gr = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2)
    gr.addColorStop(0, c[0])
    gr.addColorStop(0.5, c[1])
    gr.addColorStop(1, c[2])
    inked(g, -w / 2, -h / 2, w, h, 16, i === 2 ? '#ffe9e4' : gr, 6)
    if (i === 2) {
      g.fillStyle = PALETTE.pink
      roundRect(g, -w / 2 + 20, -h / 2 + 20, 22, 22, 5)
      g.fill()
      g.fillStyle = C.ink
      g.font = `500 18px ${FONTS.label}`
      g.fillText(`${cat.slug.split('-')[0]}_brief.pdf`, -w / 2 + 54, -h / 2 + 40)
    } else {
      g.fillStyle = C.ink
      roundRect(g, -w / 2 + 16, -h / 2 + 14, 150, 30, 15)
      g.fill()
      g.fillStyle = '#fff'
      g.font = `500 17px ${FONTS.label}`
      g.fillText(i ? 'project_02.png' : 'project_01.png', -w / 2 + 28, -h / 2 + 36)
    }
    g.restore()
  })

  // frosted front pocket with a wavy top edge
  const py = fy + fh * 0.4
  const ph = fh * 0.6
  g.save()
  g.beginPath()
  g.moveTo(fx, py + 30)
  g.quadraticCurveTo(fx, py, fx + 30, py)
  g.lineTo(fx + fw * 0.4, py)
  g.bezierCurveTo(fx + fw * 0.47, py, fx + fw * 0.48, py + 26, fx + fw * 0.55, py + 26)
  g.lineTo(fx + fw - 30, py + 26)
  g.quadraticCurveTo(fx + fw, py + 26, fx + fw, py + 56)
  g.lineTo(fx + fw, py + ph - 28)
  g.quadraticCurveTo(fx + fw, py + ph, fx + fw - 28, py + ph)
  g.lineTo(fx + 28, py + ph)
  g.quadraticCurveTo(fx, py + ph, fx, py + ph - 28)
  g.closePath()
  const pocket = g.createLinearGradient(0, py, 0, py + ph)
  pocket.addColorStop(0, '#ff98a2')
  pocket.addColorStop(1, '#ec7886')
  g.fillStyle = pocket
  g.fill()
  g.lineWidth = 7
  g.strokeStyle = C.ink
  g.stroke()
  g.restore()

  // title, count and dots on the pocket
  const filled = Math.min(3, Math.floor((rt - 0.25) / 0.28) + 1)
  g.fillStyle = C.ink
  fit(g, cat.title, 64, FONTS.display, fw - 180)
  g.fillText(cat.title, fx + 34, py + ph - 70)
  g.font = `600 21px ${FONTS.label}`
  g.fillStyle = '#5c2634'
  g.fillText(`${cat.project_count ?? 0} projects`, fx + 36, py + ph - 34)
  for (let i = 0; i < 4; i++) {
    g.fillStyle = i < Math.max(0, filled) + (rt > 1.2 ? 1 : 0) ? C.ink : 'rgba(20,9,15,0.25)'
    roundRect(g, fx + fw - 140 + i * 26, py + ph - 52, 16, 16, 4)
    g.fill()
  }
  g.globalAlpha = 1

  g.fillStyle = C.pink
  g.font = `600 21px ${FONTS.label}`
  g.textAlign = 'center'
  if (rt > 1 && Math.floor(t * 2) % 2 === 0) g.fillText('▶ OPENING FOLDER', W / 2, H - 46)
  g.textAlign = 'left'
}
