import { PALETTE, FONTS } from '../theme'

// Everything shown on the CRT is drawn here with the 2D canvas API.
// Edit the text in this file to change what the little OS says.

export const SCREEN_PX = { w: 1024, h: 786 }

// the RA monogram (same paths as components/ui/Logo.jsx), drawn with canvas
const LOGO = {
  stroke: ['M19 21 V97', 'M28 40 A22 22 0 1 0 72 40 A22 22 0 1 0 28 40', 'M52 64 L72 97 L104 14 L136 97'].map((d) => new Path2D(d)),
  shine: new Path2D('M50 18 A22 22 0 0 1 70.67 32.48'),
  bar: new Path2D('M88 70 H120'),
}
export function drawLogo(g, x, y, h, color = '#EFEFEF') {
  const s = h / 120
  g.save()
  g.translate(x, y)
  g.scale(s, s)
  g.lineCap = 'round'
  g.lineJoin = 'round'
  g.lineWidth = 18
  g.strokeStyle = color
  LOGO.stroke.forEach((p) => g.stroke(p))
  g.strokeStyle = PALETTE.pink
  g.lineCap = 'butt'
  g.stroke(LOGO.shine)
  g.lineCap = 'round'
  g.lineWidth = 11
  g.stroke(LOGO.bar)
  g.fillStyle = PALETTE.pink
  g.beginPath()
  g.arc(50, 40, 5, 0, Math.PI * 2)
  g.fill()
  g.restore()
}

const noise = document.createElement('canvas')
noise.width = 256
noise.height = 196
const nctx = noise.getContext('2d')
const nimg = nctx.createImageData(256, 196)

// shrink a font until the text fits in maxW
function fit(g, text, size, family, maxW) {
  let px = size
  g.font = `${px}px ${family}`
  while (g.measureText(text).width > maxW && px > 10) {
    px -= 2
    g.font = `${px}px ${family}`
  }
}

function drawStatic(g, W, H) {
  const d = nimg.data
  for (let i = 0; i < d.length; i += 4) {
    const v = Math.random() * 255
    d[i] = v
    d[i + 1] = v * 0.92
    d[i + 2] = v * 0.94
    d[i + 3] = 255
  }
  nctx.putImageData(nimg, 0, 0)
  g.imageSmoothingEnabled = false
  g.drawImage(noise, 0, 0, W, H)
  g.imageSmoothingEnabled = true
}

function menuBar(g, W) {
  g.fillStyle = PALETTE.white
  g.fillRect(0, 0, W, 40)
  g.fillStyle = '#000'
  g.fillRect(0, 40, W, 3)
  g.font = `500 21px ${FONTS.label}`
  drawLogo(g, 14, 8, 26, '#000')
  g.fillStyle = '#000'
  g.fillText('File   Edit   View   Disc   Help', 62, 30)
  const d = new Date()
  g.textAlign = 'right'
  g.fillText(
    `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`,
    W - 18,
    30,
  )
  g.textAlign = 'left'
}

function desktopIcons(g, W, H) {
  g.font = `500 17px ${FONTS.label}`
  // hard disk
  g.fillStyle = PALETTE.silver
  g.fillRect(W - 110, 70, 64, 38)
  g.fillStyle = '#000'
  g.fillRect(W - 100, 96, 20, 4)
  g.fillStyle = PALETTE.white
  g.fillText('Reem HD', W - 118, 134)
  // trash
  g.fillStyle = PALETTE.silver
  g.fillRect(W - 98, H - 130, 40, 52)
  g.fillStyle = '#555'
  for (let i = 0; i < 4; i++) g.fillRect(W - 92 + i * 9, H - 122, 3, 38)
  g.fillStyle = PALETTE.white
  g.fillText('Trash', W - 106, H - 52)
}

function windowFrame(g, x, y, w, h, title) {
  g.fillStyle = 'rgba(0,0,0,0.45)'
  g.fillRect(x + 10, y + 10, w, h)
  g.fillStyle = PALETTE.white
  g.fillRect(x, y, w, h)
  g.strokeStyle = '#000'
  g.lineWidth = 4
  g.strokeRect(x, y, w, h)
  // title bar stripes
  g.fillStyle = '#000'
  for (let i = 0; i < 6; i++) g.fillRect(x + 8, y + 10 + i * 6, w - 16, 2)
  g.fillStyle = PALETTE.white
  g.font = `500 21px ${FONTS.label}`
  const tw = g.measureText(title).width
  g.fillRect(x + w / 2 - tw / 2 - 14, y + 4, tw + 28, 40)
  g.fillRect(x + 12, y + 8, 32, 32)
  g.strokeStyle = '#000'
  g.lineWidth = 3
  g.strokeRect(x + 16, y + 12, 24, 24)
  g.fillStyle = '#000'
  g.textAlign = 'center'
  g.fillText(title, x + w / 2, y + 34)
  g.textAlign = 'left'
  g.fillRect(x, y + 48, w, 3)
}

function discIcon(g, cx, cy, r, mark) {
  g.fillStyle = PALETTE.silver
  g.beginPath()
  g.arc(cx, cy, r, 0, Math.PI * 2)
  g.fill()
  g.strokeStyle = '#000'
  g.lineWidth = 3
  g.stroke()
  g.fillStyle = PALETTE.white
  g.beginPath()
  g.arc(cx, cy, r * 0.38, 0, Math.PI * 2)
  g.fill()
  g.stroke()
  if (mark) {
    g.fillStyle = PALETTE.pink
    g.font = `600 ${r * 0.7}px ${FONTS.label}`
    g.textAlign = 'center'
    g.fillText(mark, cx, cy + r * 0.3)
    g.textAlign = 'left'
  }
}

function scanlines(g, W, H, t) {
  g.fillStyle = 'rgba(0,0,0,0.13)'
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
  v.addColorStop(1, 'rgba(0,0,0,0.55)')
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
    g.fillStyle = '#151515'
    g.fillRect(0, 0, W, H)
    const bw = 560
    const bh = 150
    const x = (W - bw) / 2
    const y = H / 2 - bh / 2 - 20
    g.fillStyle = PALETTE.white
    g.fillRect(x, y, bw, bh)
    g.strokeStyle = '#000'
    g.lineWidth = 5
    g.strokeRect(x, y, bw, bh)
    g.strokeRect(x + 8, y + 8, bw - 16, bh - 16)
    // the logo
    drawLogo(g, x + 28, y + 26, 46, '#111')
    g.fillStyle = '#000'
    fit(g, "Welcome to Reem's Desk.", 28, FONTS.label, bw - 130)
    g.fillText("Welcome to Reem's Desk.", x + 96, y + 62)
    // progress
    g.strokeRect(x + 36, y + 92, bw - 72, 28)
    g.fillStyle = PALETTE.pink
    g.fillRect(x + 40, y + 96, (bw - 80) * s.boot, 20)
    g.fillStyle = PALETTE.silver
    g.font = `500 21px ${FONTS.label}`
    g.textAlign = 'center'
    g.fillText(s.boot < 1 ? 'Starting up…' : 'Ready.', W / 2, y + bh + 50)
    g.textAlign = 'left'
    scanlines(g, W, H, t)
    return
  }

  if (phase === 'reading') {
    drawStatic(g, W, H)
    g.fillStyle = 'rgba(0,0,0,0.65)'
    g.fillRect(0, H / 2 - 46, W, 92)
    g.fillStyle = PALETTE.pink
    g.font = `500 36px ${FONTS.label}`
    g.textAlign = 'center'
    const dots = '.'.repeat(1 + (Math.floor(t * 3) % 3))
    g.fillText(`READING DISC${dots}`, W / 2, H / 2 + 16)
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
  g.fillStyle = '#1a1a1a'
  g.fillRect(0, 0, W, H)
  // dither pattern
  g.fillStyle = '#222'
  for (let y = 44; y < H; y += 6) for (let x = (y / 6) % 2 ? 0 : 3; x < W; x += 6) g.fillRect(x, y, 2, 2)
  menuBar(g, W)
  desktopIcons(g, W, H)

  const ww = 640
  const wh = 330
  const x = (W - ww) / 2 - 20
  const y = 190
  windowFrame(g, x, y, ww, wh, "Reem's Cases")
  const busy = phase === 'insert' || phase === 'eject'
  discIcon(g, x + 100, y + 160, 54, busy ? '' : '?')
  g.fillStyle = '#000'
  g.font = `500 24px ${FONTS.label}`
  if (phase === 'insert') {
    g.fillText('Disc detected…', x + 190, y + 130)
    g.fillStyle = PALETTE.grey
    g.fillText(cat ? cat.title : '', x + 190, y + 172)
  } else if (phase === 'eject') {
    g.fillText('Ejecting disc…', x + 190, y + 130)
  } else {
    g.fillText('No disc in the drive.', x + 190, y + 120)
    g.fillStyle = '#333'
    g.fillText('Pick a CD from the desk', x + 190, y + 168)
    g.fillText('to open a category.', x + 190, y + 202)
  }
  g.fillStyle = PALETTE.grey
  g.font = `500 20px ${FONTS.label}`
  g.fillText(`${count} discs available`, x + 190, y + 280)
  if (phase === 'case' && cat) {
    g.fillStyle = PALETTE.pink
    g.fillText(`▸ ${cat.title} selected`, x + 190, y + 246)
  }
  scanlines(g, W, H, t)
}


/* ── the disc opens as a glass folder that fills with files ── */
const FILE_ARTS = [
  ['#1a1a1a', '#ff98a2', '#fff3f4'],
  ['#ff98a2', '#efefef', '#6b2f37'],
  ['#efefef', '#ffd2d7', '#ff7d8e'],
]
function roundRect(g, x, y, w, h, r) {
  g.beginPath()
  g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h)
}
function drawFolderScreen(g, W, H, cat, rt, t) {
  // background: dark with a pink glow
  g.fillStyle = '#0a0a0a'
  g.fillRect(0, 0, W, H)
  const glow = g.createRadialGradient(W / 2, H * 0.55, 10, W / 2, H / 2, W * 0.65)
  glow.addColorStop(0, 'rgba(255,152,162,0.28)')
  glow.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = glow
  g.fillRect(0, 0, W, H)

  const appear = Math.min(1, rt / 0.35)
  const fw = 520
  const fh = 400
  const fx = (W - fw) / 2
  const fy = H / 2 - fh / 2 + 10 + (1 - appear) * 30
  g.globalAlpha = appear

  // back panel + tab
  g.fillStyle = '#e9e9e9'
  roundRect(g, fx + 14, fy, fw * 0.38, 70, 22)
  g.fill()
  roundRect(g, fx + 14, fy + 26, fw - 28, fh - 52, 24)
  g.fill()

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
    g.fillStyle = i === 2 ? '#fbfbfb' : gr
    roundRect(g, -w / 2, -h / 2, w, h, 16)
    g.fill()
    if (i === 2) {
      g.fillStyle = PALETTE.pink
      roundRect(g, -w / 2 + 20, -h / 2 + 20, 22, 22, 5)
      g.fill()
      g.fillStyle = '#222'
      g.font = `500 18px ${FONTS.label}`
      g.fillText(`${cat.slug.split('-')[0]}_brief.pdf`, -w / 2 + 54, -h / 2 + 40)
    } else {
      g.fillStyle = 'rgba(20,20,20,0.5)'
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
  pocket.addColorStop(0, 'rgba(255,255,255,0.86)')
  pocket.addColorStop(1, 'rgba(240,226,228,0.92)')
  g.fillStyle = pocket
  g.fill()
  g.restore()

  // title, count and dots on the pocket
  const filled = Math.min(3, Math.floor((rt - 0.25) / 0.28) + 1)
  g.fillStyle = '#121212'
  fit(g, cat.title, 64, FONTS.display, fw - 180)
  g.fillText(cat.title, fx + 34, py + ph - 70)
  g.font = `500 20px ${FONTS.label}`
  g.fillStyle = '#777'
  g.fillText(`${cat.project_count ?? 0} projects`, fx + 36, py + ph - 34)
  for (let i = 0; i < 4; i++) {
    g.fillStyle = i < Math.max(0, filled) + (rt > 1.2 ? 1 : 0) ? '#121212' : 'rgba(0,0,0,0.2)'
    roundRect(g, fx + fw - 140 + i * 26, py + ph - 52, 16, 16, 4)
    g.fill()
  }
  g.globalAlpha = 1

  g.fillStyle = PALETTE.grey
  g.font = `500 20px ${FONTS.label}`
  g.textAlign = 'center'
  if (rt > 1 && Math.floor(t * 2) % 2 === 0) g.fillText('▶ OPENING FOLDER', W / 2, H - 46)
  g.textAlign = 'left'
}
