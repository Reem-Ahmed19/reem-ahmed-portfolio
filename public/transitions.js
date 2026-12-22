/*
  Page changes. Every page has its own little scene, acted out by the logo character.
  A click on a link first plays the first half (it covers the old page), then the page changes
  underneath, then the second half opens onto the new page.

  To change which page gets which scene, edit PLAY just below. Speeds are in SCENES ([cover, hold, open] in ms).
*/
const PLAY = [
  ['/', 'screen'],            // the little computer switches off and on
  ['/work', 'discs'],         // CDs pour in
  ['/work/*', 'bigdisc'],     // one huge CD with the project's own cover on it
  ['/folders', 'folder'],     // a folder closes and flops open
  ['/folders/*', 'folder'],
  ['/about', 'face'],         // comes up close, and you go in through the eyes
  ['/skills', 'keys'],        // a keyboard builds itself and types the page name
  ['/experience', 'stairs'],  // climbs the steps
  ['/education', 'stamp'],    // papers pile up, then the stamp
  ['/resume', 'receipt'],     // printed, then torn in half
  ['/services', 'select'],    // a designer drags a selection over everything
  ['/process', 'scribble'],   // one messy line that untangles
  ['/contact', 'envelope'],   // folds into a letter, sealed
  ['/vr', 'headset'],         // the headset goes on
]

const PINK = '#ff98a2', ROSE = '#a94f5b', CREAM = '#f6efee', DARK = '#2a2224', INK = '#0b0a0a', WINE = '#6b3740', TAU = Math.PI * 2
const MARK = new Path2D('M75.209 45.0423C69.4462 45.0825 63.3279 45.0938 57.2779 45.076C50.6228 45.0565 45.1854 50.416 45.1589 57.0711L45 96.9295L69.1577 96.8747C72.4692 96.8595 82.2972 96.1432 84.5215 98.25C85.6 99.2848 86.2165 100.71 86.2312 102.205C86.2692 105.299 81.5 110 76.5 113L67.4314 117.462C53.6986 124.22 45 138.195 45 153.5C45 153.5 45.0022 175.082 45 185.05H65.2485C68.1419 185.011 72.0754 185.003 75.4497 185.001C77.2551 185 78.9902 184.302 80.2934 183.053L90.153 173.601L112.979 150.727C114.82 148.881 121.423 141.974 123.027 140.856C123.987 140.18 125.163 139.884 126.329 140.024C127.485 140.172 128.52 140.812 129.171 141.779C130.72 144.036 130.202 155.452 130.201 158.836L130.236 185.06L136.71 185.033L182 185L181.907 168.983C181.902 163.873 182.244 157.143 180.942 152.359C179.744 148.083 177.444 144.196 174.277 141.086C167.549 134.367 159.628 133.357 150.588 133.638C147.471 133.735 140.29 134.303 137.939 132.314C133.628 128.668 139.768 123.913 142.368 121.317L162.117 101.618C173.092 90.6795 185.822 81.4517 180.879 63.6592C177.922 53.0167 168.047 45.4745 157.007 45.1415C146.934 44.994 136.817 45.114 126.734 45.0995L75.209 45.0423Z')
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t
const part = (p, a, b) => clamp((p - a) / (b - a)) // the piece of the scene between a and b, as 0..1
const IN = (t) => t * t * t, OUT = (t) => 1 - (1 - t) ** 3, BOTH = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const BACK = (t, s = 1.5) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2
const DROP = (t) => (t < 0.62 ? (t / 0.62) ** 2 : 1 - 0.13 * Math.sin(((t - 0.62) / 0.38) * Math.PI)) // falls and bounces once
const rnd = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x) }

let c, W, H, M, LINE // canvas, size, shorter side, outline width

/* ── drawing helpers ── */
const at = (x, y, rot, sx, sy, fn) => { c.save(); c.translate(x, y); rot && c.rotate(rot); c.scale(sx, sy); fn(); c.restore() }
const box = (x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r) }
const poly = (...p) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath() }
const disc = (x, y, r) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU) }
const fill = (col) => { c.fillStyle = col; c.fill() }
const line = (w = LINE, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.lineJoin = c.lineCap = 'round'; c.stroke() }
const flat = (col) => { c.fillStyle = col; c.fillRect(-2, -2, W + 4, H + 4) }
const hole = (fn) => { c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; fn(); c.fill(); c.restore() }

/** the logo character. x, y is where its feet are */
function buddy(x, y, h, { sq = 1, rot = 0, look = [0, 0], blink = 0, happy = 0, flip = 1, col = PINK, spin = 0 } = {}) {
  const s = h / 140
  at(x, y, rot, (flip * s) / Math.sqrt(sq), s * sq, () => {
    if (spin) { c.translate(0, -70); c.rotate(spin); c.translate(0, 70) }
    c.translate(-113.5, -185)
    c.lineWidth = Math.max(9, (LINE * 1.7) / s); c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(MARK); c.fillStyle = col; c.fill(MARK)
    c.translate(look[0] * 9 * flip, look[1] * 7)
    for (const ex of [98, 134]) {
      if (happy) { c.beginPath(); c.moveTo(ex - 9, 75); c.quadraticCurveTo(ex, 58, ex + 9, 75); line(6.5); continue }
      c.beginPath(); c.ellipse(ex, 70, 7.5, Math.max(1.4, 11.5 * (1 - blink)), 0, 0, TAU); fill(INK)
      if (blink < 0.5) { disc(ex + 3, 66, 3); fill('#fff') }
    }
  })
}
/** big words, cut out like a sticker. Wraps by itself, stays inside `max` */
function words(text, x, y, size, max, { col = CREAM, rot = -0.05, scale = 1, edge = 2.6, lines = 3 } = {}) {
  if (scale <= 0.01) return 0
  const fit = (z) => {
    c.font = `${z}px Milany, "Arial Black", sans-serif`
    const out = []
    for (const w of text.toUpperCase().split(' ')) { const l = out[out.length - 1]; l !== undefined && c.measureText(`${l} ${w}`).width <= max ? (out[out.length - 1] = `${l} ${w}`) : out.push(w) }
    return out
  }
  let z = size, rows
  while (((rows = fit(z)), rows.length > lines || rows.some((r) => c.measureText(r).width > max)) && z > 14) z *= 0.93
  at(x, y, rot, scale, scale, () => {
    c.font = `${z}px Milany, "Arial Black", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'
    for (const pass of [0, 1]) rows.forEach((r, i) => {
      const yy = (i - (rows.length - 1) / 2) * z * 0.92
      if (pass) { c.fillStyle = col; c.fillText(r, 0, yy) } else if (edge) { c.lineWidth = LINE * edge * 2; c.lineJoin = 'round'; c.strokeStyle = INK; c.strokeText(r, 0, yy) }
    })
  })
  return z * rows.length
}
/** a keyboard key like the site's buttons. d = how far down it is pressed */
function key(x, y, w, d, tone, label) {
  const [top, side, rim, txt] = { pink: [PINK, ROSE, '#ffc3c9', INK], white: [CREAM, '#a8989a', '#fff', INK], dark: [DARK, WINE, '#5b484f', PINK] }[tone]
  const r = w * 0.17, dep = w * 0.13, o = w * 0.045, h = w - o * 2 - dep, dy = d * dep
  box(x + o, y + o + dep * 0.6, w - o * 2, h + dep * 0.4, r); fill(side)
  box(x + o, y + o + dy, w - o * 2, h, r); fill(top)
  c.save(); box(x + o * 2.6, y + o * 2.2 + dy, w - o * 5.2, h - o * 3, r * 0.72); c.clip(); box(x + o * 2.6, y + o * 2.2 + dy, w - o * 5.2, h, r * 0.72); line(w * 0.035, rim); c.restore()
  if (label) { c.fillStyle = txt; c.font = `${w * 0.44}px Milany, "Arial Black", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, x + w / 2, y + o + dy + h * 0.53) }
}
/** a CD: [body, label] colours */
function cd(x, y, r, rot, body, label) {
  at(x, y, rot, 1, 1, () => {
    disc(0, 0, r); fill(body); line()
    c.save(); disc(0, 0, r - LINE); c.clip(); c.globalAlpha = 0.2; c.fillStyle = '#fff'
    for (const a of [0, Math.PI]) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, a, a + 0.42); c.closePath(); c.fill(); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, a + 0.52, a + 0.62); c.closePath(); c.fill() }
    c.restore()
    for (const k of [0.86, 0.72]) { disc(0, 0, r * k); line(Math.max(1, r * 0.008), 'rgba(11,10,10,.35)') }
    disc(0, 0, r * 0.42); fill(label); line(LINE * 0.8); disc(0, 0, r * 0.12); fill(INK)
  })
}

/* ── the scenes ──
   each gets: k = 'in' | 'hold' | 'out', p = 0..1 inside that part, t = seconds, to = { title, image }
   at the end of 'in' and during 'hold' the whole screen must be covered. holes are cut with hole(). */
const SCENES = {
  screen: [[480, 420, 520], (k, p, t) => {
    // old tube screen: snaps to a line, to a dot, and the dot turns out to be somebody's eyes
    const s = k === 'in' ? IN(part(p, 0, 0.62)) : k === 'out' ? 1 - BACK(part(p, 0.25, 1), 0.9) : 1
    const half = (H / 2) * clamp(s), th = Math.max(3, M * 0.008)
    c.fillStyle = INK; c.fillRect(-2, -2, W + 4, half + 3); c.fillRect(-2, H - half - 1, W + 4, half + 3)
    const wide = k === 'in' ? 1 - BOTH(part(p, 0.62, 1)) : k === 'out' ? OUT(part(p, 0, 0.3)) : 0
    if (wide > 0 && s > 0.02) { for (const y of s < 0.995 ? [half, H - half] : [H / 2]) { box((W * (1 - wide)) / 2, y - th / 2, W * wide, th, th); fill(s < 0.995 ? PINK : CREAM) } }
    if (k === 'hold') {
      const open = BACK(part(p, 0, 0.3), 2.2) * (1 - part(p, 0.86, 1)), blink = p > 0.52 && p < 0.64 ? 1 : 0, e = M * 0.075, lx = Math.sin(part(p, 0.3, 0.9) * TAU) * e * 0.3
      for (const d of [-1, 1]) { c.beginPath(); c.ellipse(W / 2 + d * e * 1.5, H / 2, e, Math.max(th / 2, e * 1.45 * open * (1 - blink)), 0, 0, TAU); fill(CREAM); if (open > 0.4 && !blink) { c.beginPath(); c.ellipse(W / 2 + d * e * 1.5 + lx, H / 2, e * 0.48, e * 0.72 * open, 0, 0, TAU); fill(INK) } }
    }
  }],

  discs: [[760, 260, 620], (k, p, t, to) => {
    const s = M * (W > H ? 0.36 : 0.44), r = s * 0.68, cols = Math.ceil(W / s) + 2, rows = Math.ceil(H / (s * 0.86)) + 2, C = [[PINK, CREAM], [DARK, PINK], [CREAM, PINK], [WINE, CREAM], [DARK, CREAM], [PINK, DARK]]
    const list = []
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) list.push([(i - 0.5 + (j % 2) / 2) * s, H - (j - 0.4) * s * 0.86, i * 7 + j * 13, j / rows])
    for (const [x, y, n, up] of list) {
      const d = up * 0.42 + rnd(n) * 0.16, q = k === 'in' ? part(p, d, d + 0.42) : 1
      if (q <= 0) continue
      const [b, l] = C[Math.floor(rnd(n + 3) * C.length)]
      cd(x + (rnd(n + 5) - 0.5) * s * 0.1, mix(-r * 1.4 - H * 0.2, y, DROP(q)), r, rnd(n) * 6 + (1 - q) * (rnd(n + 1) - 0.5) * 9 + (k === 'out' ? p * p * 5 : 0), b, l)
    }
    const pop = k === 'in' ? BACK(part(p, 0.78, 1), 2) : k === 'hold' ? 1 : 1 - part(p, 0, 0.18)
    words(to.title, W / 2, H / 2, M * 0.3, W * 0.84, { scale: pop > 0 ? pop : 0, lines: 2 })
    // the holes in the middle of the CDs open up
    if (k === 'out') hole(() => { c.beginPath(); for (const [x, y, n] of list) { const q = IN(part(p, 0.05 + rnd(n) * 0.25, 0.7 + rnd(n) * 0.3)), R = r * mix(0.02, 1.12, q); q > 0 && (c.moveTo(x + R, y), c.arc(x, y, R, 0, TAU)) } if (p >= 1) c.rect(-2, -2, W + 4, H + 4) })
  }],

  bigdisc: [[720, 480, 640], (k, p, t, to) => {
    const R = Math.hypot(W, H) * 0.53, q = k === 'in' ? OUT(p) : 1, x = mix(-R * 1.05, W / 2, q), rot = (x - W / 2) / R + (k === 'out' ? p * p * 1.4 : 0), L = Math.min(R * 0.56, M * 0.46), h0 = L * 0.2
    at(x, H / 2, rot, 1, 1, () => {
      disc(0, 0, R); fill(DARK); line(LINE * 1.5)
      c.save(); disc(0, 0, R); c.clip()
      for (let i = 0; i < 9; i++) { disc(0, 0, mix(L * 1.12, R, i / 9)); line(Math.max(1, LINE * 0.35), i % 3 ? '#3b3033' : WINE) }
      c.globalAlpha = 0.13; c.fillStyle = PINK; for (const a of [-0.5, Math.PI - 0.5]) for (const [f, g] of [[0, 0.34], [0.42, 0.5]]) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, a + f, a + g); c.closePath(); c.fill() }
      c.restore()
      disc(0, 0, L); fill(PINK); line(LINE * 1.3)
      const im = to.image
      if (im) { c.save(); disc(0, 0, L - LINE * 2); c.clip(); const z = Math.max((L * 2) / im.width, (L * 2) / im.height); c.drawImage(im, (-im.width * z) / 2, (-im.height * z) / 2, im.width * z, im.height * z); c.restore(); disc(0, 0, L - LINE * 2); line(LINE * 0.7) }
      disc(0, 0, h0 * 1.5); fill(PINK); line(); disc(0, 0, h0); fill(INK)
    })
    if (k !== 'in') {
      // somebody lives in the hole
      const up = k === 'hold' ? BACK(part(p, 0.04, 0.3), 2) * (1 - IN(part(p, 0.84, 1))) : 0
      if (up > 0) { c.save(); c.beginPath(); c.rect(W / 2 - h0 * 3, H / 2 - h0 * 6, h0 * 6, h0 * 6 + h0 * 0.35); c.arc(W / 2, H / 2, h0 * 0.96, 0, Math.PI); c.clip(); buddy(W / 2, H / 2 + h0 * mix(2.6, 0.55, up), h0 * 2, { look: [Math.sin(p * 9), 0], blink: p > 0.5 && p < 0.56 ? 1 : 0 }); c.restore() }
      const pop = k === 'hold' ? BACK(part(p, 0.1, 0.42), 1.6) : 1 - part(p, 0, 0.2)
      words(to.title, W / 2, H - M * 0.17, M * 0.135, W * 0.88, { scale: Math.max(0, pop), lines: 2 })
    }
    if (k === 'out') { const o = p < 0.16 ? h0 * OUT(p / 0.16) : mix(h0, R * 1.04, IN(part(p, 0.12, 1))); hole(() => disc(W / 2, H / 2, o)); if (p < 0.97) { disc(W / 2, H / 2, o); line(LINE * 2.2, PINK) } }
  }],

  folder: [[620, 340, 640], (k, p, t, to) => {
    const tab = H * 0.13, back = k === 'in' ? OUT(part(p, 0, 0.72)) : 1, front = k === 'in' ? BACK(part(p, 0.3, 1), 0.7) : 1
    if (k !== 'out') {
      const y = mix(H + 10, -tab, back)
      c.beginPath(); c.moveTo(-9, H + 20); c.lineTo(-9, y + tab * 0.7); c.lineTo(W * 0.05, y + tab * 0.7); c.lineTo(W * 0.09, y - tab * 0.1); c.lineTo(W * 0.42, y - tab * 0.1); c.lineTo(W * 0.46, y + tab * 0.7); c.lineTo(W + 9, y + tab * 0.7); c.lineTo(W + 9, H + 20); c.closePath(); fill(ROSE); line()
      for (let i = 0; i < 3; i++) { const py = mix(H * 1.4, H * (0.1 + i * 0.07), OUT(part(p, 0.12 + i * 0.07, 0.75 + i * 0.05))); at(W * (0.3 + i * 0.2), py, (i - 1) * 0.07, 1, 1, () => { box(-W * 0.24, 0, W * 0.48, H, 12); fill(i % 2 ? '#fff' : CREAM); line(); for (let n = 0; n < 4; n++) { box(-W * 0.19, 34 + n * 26, W * (n % 2 ? 0.2 : 0.33), 9, 5); fill(n ? '#d9cbcd' : PINK) } }) }
    }
    // the front of the folder: comes up, then flops down towards you with the character sliding on it
    const fall = k === 'out' ? IN(part(p, 0.08, 1)) : 0, top = mix(mix(H + 20, -LINE * 2, front), H * 1.12, fall), out = fall * W * 0.22
    poly([-out - 9, top], [W + out + 9, top], [W + 9, H + 30], [-9, H + 30]); fill(fall > 0.02 ? '#ff8c98' : PINK); line(LINE * 1.4)
    if (fall < 0.9) { c.save(); poly([-out, top], [W + out, top], [W, H + 30], [0, H + 30]); c.clip(); const mid = (top + H) / 2, sc = clamp(1 - fall); at(W / 2, mid, 0, 1 + fall * 0.25, sc, () => words(to.title, 0, 0, M * 0.32, W * 0.8, { rot: -0.04, col: CREAM, scale: k === 'in' ? Math.max(0, BACK(part(p, 0.72, 1), 2)) : 1 })); c.restore() }
    if (k === 'out') buddy(W * 0.76, top + 4, M * 0.17, { col: CREAM, rot: 0.12 + fall * 0.5, happy: 1, sq: 1 + Math.sin(t * 22) * 0.05 })
    else if (k === 'hold') { const j = BACK(part(p, 0, 0.5), 1.8); buddy(W * 0.76, mix(-10, M * 0.215, j), M * 0.17, { col: CREAM, look: [-1, 1], sq: 1 }) }
  }],

  face: [[760, 560, 620], (k, p) => {
    const drop = part(p, 0, 0.44), h = M * 0.3, zoom = k === 'in' ? IN(part(p, 0.56, 1)) : 1, big = Math.min(W * 0.42, H * 0.7) / 36, S = mix(h / 140, big, zoom)
    if (k === 'in') {
      const y0 = H / 2 + h / 2, land = part(p, 0.4, 0.56), sq = drop < 1 ? 1.12 : 1 - Math.sin(land * Math.PI) * 0.22, fy = mix(y0 - 115 * (h / 140), H / 2, zoom)
      if (zoom > 0) { const g = IN(part(p, 0.68, 1)) * Math.hypot(W, H) * 0.62; g > 0 && (disc(W / 2, H / 2, g), fill(PINK)) }
      if (drop < 1) buddy(W / 2, mix(-20, y0, IN(drop)), h, { sq })
      else buddy(mix(W / 2, W / 2 - 2.5 * S, zoom), fy + 115 * S, S * 140, { sq: zoom ? 1 : sq, look: [0, zoom ? 0 : -0.4] })
      if (p > 0.985) flat(PINK)
    }
    if (k !== 'in' || p > 0.985) {
      flat(PINK)
      const q = k === 'hold' ? p : k === 'in' ? 0 : 1, lx = q < 0.3 ? -OUT(part(q, 0.05, 0.22)) : mix(-1, 1, BOTH(part(q, 0.32, 0.5))) * (1 - BOTH(part(q, 0.74, 0.88))), blink = q > 0.62 && q < 0.72 ? Math.sin(part(q, 0.62, 0.72) * Math.PI) : 0, g = k === 'out' ? IN(part(p, 0.14, 1)) : 0
      const eye = (d, grow) => { const rx = mix(7.5 * big, Math.hypot(W, H) * 0.62, grow), ry = mix(11.5 * big * (1 - blink * 0.94), Math.hypot(W, H) * 0.72, grow); c.ellipse(W / 2 + d * 18 * big + lx * 7 * big, H / 2, rx, Math.max(3, ry), 0, 0, TAU) }
      if (k !== 'out') for (const d of [-1, 1]) { c.beginPath(); eye(d, 0); fill(INK); if (blink < 0.4) { disc(W / 2 + d * 18 * big + lx * 7 * big + 3 * big, H / 2 - 4 * big, 3 * big); fill('#fff') } }
      else for (const d of [-1, 1]) { const ox = W / 2 + d * 18 * big, rx = mix(7.5 * big, Math.hypot(W, H) * 0.62, g), ry = mix(11.5 * big, Math.hypot(W, H) * 0.72, g), lid = OUT(part(p, 0, 0.22)); c.beginPath(); c.ellipse(ox, H / 2, rx, ry, 0, 0, TAU); lid < 1 && fill(INK); if (g < 0.6) line(LINE * 2.5); hole(() => { c.beginPath(); c.ellipse(ox, H / 2, rx * lid, ry * lid, 0, 0, TAU) }) }
    }
  }],

  keys: [[640, 760, 560], (k, p, t, to) => {
    const word = to.title.toUpperCase().split(' ')[0].slice(0, 9), n = Math.max(word.length + 2, W > 900 ? 11 : W > 560 ? 9 : word.length + 1), s = W / n, rows = Math.ceil(H / s) + 1, mid = Math.floor(rows / 2) - (rows % 2 ? 0 : 1), y0 = (H - rows * s) / 2, first = Math.floor((n - word.length) / 2), AZ = 'QWRTPSDFGHJKLZXCVBNM?!&#+'
    const step = k === 'hold' ? p * (word.length + 0.6) : k === 'out' ? word.length : 0, li = Math.min(word.length - 1, Math.floor(step)), cx = (first + li + 0.5) * s, cy = y0 + (mid + 0.5) * s
    for (let j = rows - 1; j >= 0; j--) for (let i = 0; i < n; i++) {
      const x = i * s, y = y0 + j * s, id = i * 5 + j * 17, on = j === mid && i >= first && i < first + word.length, li2 = i - first
      const q = k === 'in' ? part(p, (1 - j / rows) * 0.3 + rnd(id) * 0.22, (1 - j / rows) * 0.3 + rnd(id) * 0.22 + 0.44) : 1
      if (q <= 0) continue
      const far = Math.hypot(x + s / 2 - cx, y + s / 2 - cy) / Math.hypot(W, H), g = k === 'out' ? IN(part(p, far * 0.75, far * 0.75 + 0.4)) : 0
      if (g >= 1) continue
      const press = on && k !== 'in' ? (step >= li2 && step < li2 + 0.55 ? 1 : 0) : k === 'out' ? part(p, far * 0.75 - 0.12, far * 0.75) : 0, yy = mix(H + s * 1.5, y, BACK(q, 1.1)) + g * s * 0.6
      at(x + s / 2, yy + s / 2, g * (rnd(id) - 0.5) * 1.4, 1 - g, 1 - g, () => { c.fillStyle = INK; c.fillRect(-s / 2 - 1, -s / 2 - 1, s + 2, s + 2); key(-s / 2, -s / 2, s, press, on ? (k === 'in' || step < li2 ? 'white' : 'pink') : rnd(id + 2) > 0.97 ? 'white' : 'dark', on ? word[li2] : AZ[Math.floor(rnd(id) * AZ.length)]) })
    }
    // hops along the word and types it
    if (k === 'hold') { const f = step - li, from = li ? cx - s : cx, h = s * 0.62; buddy(mix(from, cx, OUT(clamp(f / 0.3 + (li ? 0 : 1)))), y0 + mid * s + s * 0.2 - Math.sin(clamp((f + (li ? 0 : 0.3)) / 0.32) * Math.PI) * s * 0.55 - (li ? 0 : (1 - DROP(part(p, 0, 0.09))) * H * 0.5), h, { sq: f > 0.3 && f < 0.5 ? 0.82 : 1.04, look: [1, 0.6], happy: li === word.length - 1 ? 1 : 0 }) }
    else if (k === 'out' && p < 0.45) buddy(cx, y0 + mid * s + s * 0.2 - Math.sin(p * 4) * s * 1.6, s * 0.62 * (1 - IN(p / 0.45)), { happy: 1, spin: p * 7 })
  }],

  stairs: [[900, 260, 560], (k, p, t, to) => {
    const n = W > H ? 7 : 5, w = W / n, tone = [WINE, PINK, CREAM, DARK, PINK, ROSE, CREAM], tops = []
    for (let i = 0; i < n; i++) {
      const step = H * (0.86 - (i / (n - 1)) * 0.62), a = k === 'in' ? BACK(part(p, i * 0.05, i * 0.05 + 0.26), 1.4) : 1, b = k === 'in' ? BOTH(part(p, 0.74 + (n - i) * 0.012, 0.98)) : 1, go = k === 'out' ? IN(part(p, i * 0.06, i * 0.06 + 0.62)) : 0
      const y = mix(mix(H + 40, step, a), -20, b) ; tops.push(mix(mix(H + 40, step, a), -20, b))
      if (go >= 1) continue
      const yy = y - go * (H + 80)
      c.beginPath(); c.rect(i * w - 1, yy, w + 2, H + 60); fill(tone[i % 7]); line(); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(i * w + LINE, yy + LINE * 0.5, w - LINE * 2, LINE * 1.6)
    }
    if (k === 'in') { const s = part(p, 0.16, 0.76) * (n - 0.2), i = Math.min(n - 1, Math.floor(s)), f = clamp((s - i) * 1.5), a = tops[Math.max(0, i - 1)], b = tops[i], x0 = i ? (i - 0.5) * w : -w * 0.4; if (p > 0.14) buddy(mix(x0, (i + 0.5) * w, f), mix(a, b, f) - Math.sin(f * Math.PI) * M * 0.12, Math.min(w * 0.62, M * 0.19), { sq: f < 1 ? 1.08 : 0.9, look: [1, -0.6], happy: i === n - 1 && f === 1 ? 1 : 0 }) }
    const pop = k === 'in' ? 0 : k === 'hold' ? BACK(part(p, 0, 0.6), 2) : 1 - part(p, 0, 0.16)
    words(to.title, W / 2, H / 2, M * 0.27, W * 0.86, { scale: Math.max(0, pop), lines: 2 })
  }],

  stamp: [[760, 520, 600], (k, p, t, to) => {
    const lift = k === 'out' ? IN(p) : 0, shake = k === 'hold' && p > 0.3 && p < 0.5 ? Math.sin(p * 190) * M * 0.012 * (1 - part(p, 0.3, 0.5)) : 0
    const sheet = (x, y, rot, w, h, tone, big) => at(x, y, rot, 1, 1, () => { box(-w / 2, -h / 2, w, h, 6); fill(tone); line(); c.lineWidth = LINE * 0.7; c.strokeStyle = big ? PINK : '#d9cbcd'; const m = Math.min(w, h) * 0.06; c.strokeRect(-w / 2 + m, -h / 2 + m, w - m * 2, h - m * 2); if (!big) for (let i = 0; i < 4; i++) { box(-w * (i ? 0.3 : 0.2), -h * 0.22 + i * h * 0.13, w * (i ? 0.6 : 0.4), h * 0.045, 9); fill(i ? '#e2d5d7' : PINK) } })
    if (k === 'in') for (let i = 0; i < 11; i++) { const q = OUT(part(p, i * 0.055, i * 0.055 + 0.3)); if (q <= 0) continue; const a = rnd(i) * TAU, X = W * (0.14 + 0.72 * rnd(i + 20)), Y = H * (0.14 + 0.72 * rnd(i + 40)); sheet(mix(W / 2 + Math.cos(a) * W, X, q), mix(H / 2 + Math.sin(a) * H * 1.2, Y, q), (rnd(i + 7) - 0.5) * 0.9 + (1 - q) * 3, M * 0.78, M * 0.56, ['#fff', CREAM, '#ffe3e6'][i % 3]) }
    const q = k === 'in' ? OUT(part(p, 0.62, 1)) : 1
    if (q <= 0) return
    // the last sheet is as big as the screen
    c.save(); c.translate(shake - lift * W * 0.35, mix(H * 1.35, 0, q) - lift * H * 1.75 + shake); c.rotate((1 - q) * 0.25 - lift * 0.55)
    sheet(W / 2, H / 2, 0, W + LINE * 4 + (k === 'out' ? 0 : 40), H + LINE * 4 + (k === 'out' ? 0 : 40), CREAM, true)
    words(to.title, W / 2, H * 0.4, M * 0.27, W * 0.8, { col: INK, edge: 0, rot: 0, lines: 2 })
    const z = k === 'hold' ? part(p, 0.12, 0.32) : k === 'out' ? 1 : 0, R = M * 0.15
    if (z >= 1) at(W * 0.5 + M * 0.2, H * 0.7, -0.22, 1, 1, () => { c.globalAlpha = 0.92; disc(0, 0, R); line(LINE * 1.5, ROSE); disc(0, 0, R * 0.82); line(LINE * 0.7, ROSE); c.scale(R / 105, R / 105); c.translate(-113.5, -115); c.fillStyle = ROSE; c.fill(MARK) })
    c.restore()
    // the character is the stamp: jumps up, slams down, hops off
    if (k === 'hold') { const off = OUT(part(p, 0.55, 1)); buddy(W * 0.5 + M * 0.2 + off * M * 0.34, H * 0.7 + R * 0.9 - (z < 1 ? (1 - z * z) * H * 0.75 : Math.sin(off * Math.PI) * M * 0.16) + shake, M * 0.26, { sq: z < 1 ? 1.15 : off ? 1 : 0.72, rot: off * 0.1, happy: off > 0 ? 1 : 0 }) }
  }],

  receipt: [[820, 300, 560], (k, p, t, to) => {
    // feeds out in jerks like a real printer
    const steps = 9, q = k === 'in' ? (Math.floor(p * steps) + OUT(clamp((p * steps % 1) * 1.7))) / steps : 1, y = q * (H + 60) - H - 40, teeth = Math.ceil(W / (M * 0.055)), tw = W / teeth, tear = H * 0.56
    const paper = () => {
      c.beginPath(); c.moveTo(-9, -40); c.lineTo(-9, H + 20); for (let i = 0; i <= teeth; i++) c.lineTo(i * tw, H + (i % 2 ? 20 : 44)); c.lineTo(W + 9, H + 20); c.lineTo(W + 9, -40); c.closePath(); fill(CREAM); line()
      words(to.title, W / 2, H * 0.27, M * 0.3, W * 0.86, { col: INK, edge: 0, rot: 0, lines: 1 })
      const a = W * (W > H ? 0.24 : 0.12), b = W - a, u = H * 0.05
      for (let i = 0; i < 4; i++) { const yy = H * 0.46 + i * u; box(a, yy, (b - a) * [0.34, 0.26, 0.4, 0.3][i], u * 0.36, 9); fill(i === 1 ? PINK : DARK); for (let x = a + (b - a) * 0.48; x < b - (b - a) * 0.16; x += u * 0.5) { disc(x, yy + u * 0.26, u * 0.07); fill('#a8989a') } box(b - (b - a) * 0.12, yy, (b - a) * 0.12, u * 0.36, 9); fill(DARK) }
      let x = a; for (let i = 0; x < b - 4; i++) { const w = (b - a) * (0.006 + rnd(i + 2) * 0.014); if (i % 2 === 0) { c.fillStyle = INK; c.fillRect(x, H * 0.74, Math.min(w, b - x), H * 0.13) } x += w }
    }
    if (k !== 'out') { c.save(); c.translate(0, y); paper(); c.restore(); if (k === 'hold') { flat; const f = part(p, 0.1, 0.9); buddy(mix(-M * 0.15, W * 0.12, OUT(f)), tear + M * 0.02, M * 0.2, { look: [1, 0], sq: 1 + Math.sin(f * 30) * 0.05 }) } return }
    // torn in half by hand
    const jag = (dir) => { c.beginPath(); c.moveTo(-60, tear); for (let i = 0; i <= 26; i++) c.lineTo((W * i) / 26, tear + (rnd(i) - 0.5) * M * 0.07); c.lineTo(W + 60, tear); c.lineTo(W + 60, dir < 0 ? -H : H * 2); c.lineTo(-60, dir < 0 ? -H : H * 2); c.closePath() }
    const g = IN(p)
    for (const d of [-1, 1]) { c.save(); c.translate(d * W * 0.05 * p, d * g * H * 1.25); c.rotate(d * g * (d < 0 ? 0.12 : 0.3)); jag(d); c.save(); c.clip(); paper(); c.restore(); c.save(); c.clip(); c.restore(); c.restore() }
    if (p < 0.95) buddy(mix(W * 0.12, W * 1.1, BOTH(p)), tear + M * 0.02 - Math.abs(Math.sin(p * 13)) * M * 0.05, M * 0.2, { look: [1, 0], rot: 0.12, happy: 1 })
  }],

  select: [[640, 700, 520], (k, p, t, to) => {
    const u = clamp(M * 0.03, 15, 30)
    const handles = (x, y, w, h) => { c.lineWidth = Math.max(2, LINE * 0.6); c.strokeStyle = ROSE; c.strokeRect(x, y, w, h); for (const i of [0, 0.5, 1]) for (const j of [0, 0.5, 1]) { if (i === 0.5 && j === 0.5) continue; box(x + w * i - u * 0.32, y + h * j - u * 0.32, u * 0.64, u * 0.64, 2); fill('#fff'); line(Math.max(2, LINE * 0.6), ROSE) } }
    const cursor = (x, y, name) => at(x, y, 0, u / 11, u / 11, () => { poly([0, 0], [0, 17], [4.6, 13], [8, 20], [11.4, 18.4], [8.2, 11.8], [14, 11.4]); c.lineWidth = 3; c.strokeStyle = '#fff'; c.lineJoin = 'round'; c.stroke(); fill(INK); if (name) { c.font = '600 11px Poppins, sans-serif'; const w = c.measureText(name).width; box(13, 19, w + 14, 19, 6); fill(ROSE); c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(name, 20, 29) } })
    let x0 = W * 0.07, y0 = H * 0.12, x1 = x0, y1 = y0
    if (k === 'in') { const a = BOTH(part(p, 0.1, 0.8)), b = OUT(part(p, 0.78, 1)); x1 = mix(x0, W * 0.93, a); y1 = mix(y0, H * 0.88, a); const cx = x1, cy = y1; x0 = mix(x0, -40, b); y0 = mix(y0, -40, b); x1 = mix(x1, W + 40, b); y1 = mix(y1, H + 40, b); c.fillStyle = PINK; c.fillRect(x0, y0, x1 - x0, y1 - y0); a < 1 && handles(x0, y0, x1 - x0, y1 - y0); cursor(cx, cy, 'Reem'); return }
    if (k === 'out') { const g = BOTH(p); x0 = mix(-40, W * 1.02, g); y0 = mix(-40, H * 1.02, g); c.fillStyle = PINK; c.fillRect(x0, y0, W + 60, H + 60); handles(x0, y0, W + 60, H + 60); cursor(x0, y0, 'Reem'); return }
    flat(PINK)
    // types the page name into a text box, then scales it up by the corner
    const ty = part(p, 0, 0.5), n = Math.ceil(ty * to.title.length), g = 1 + BACK(part(p, 0.56, 0.86), 1.2) * 0.34, bw = W * 0.62, bh = M * 0.3
    c.save(); c.translate(W / 2, H / 2); c.scale(g, g); words(to.title.slice(0, n) || ' ', 0, 0, M * 0.24, bw * 0.92, { rot: 0, col: CREAM, lines: 1 }); c.restore()
    handles(W / 2 - (bw * g) / 2, H / 2 - (bh * g) / 2, bw * g, bh * g); cursor(W / 2 + (bw * g) / 2, H / 2 + (bh * g) / 2, 'Reem')
  }],

  scribble: [[860, 180, 700], (k, p, t, to) => {
    const rows = W > H ? 6 : 9, h = H / rows, pts = []
    for (let i = 0; i <= rows; i++) { const y = (i + 0.5) * h - h * 0.25, l = i % 2 === 0; pts.push(l ? [-h, y] : [W + h, y], l ? [W + h, y + h * 0.5] : [-h, y + h * 0.5]) }
    const path = new Path2D(); path.moveTo(...pts[0])
    let len = 0; const seg = []
    for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push([len, d, a, b]); len += d; path.lineTo(...b) }
    const q = k === 'in' ? mix(p, BOTH(p), 0.4) : k === 'hold' ? 1 : mix(p, BOTH(p), 0.4), s = len * q
    const where = (d) => { const g = seg.find(([o, l]) => d <= o + l) || seg[seg.length - 1], f = clamp((d - g[0]) / g[1]); return [mix(g[2][0], g[3][0], f), mix(g[2][1], g[3][1], f), g[3][0] > g[2][0] ? 1 : -1] }
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'
    if (k === 'out') { c.setLineDash([len * 2, len * 4]); c.lineDashOffset = -s } else c.setLineDash([s, len * 4])
    c.strokeStyle = INK; c.lineWidth = h * 1.62 + LINE * 2; c.stroke(path); c.strokeStyle = PINK; c.lineWidth = h * 1.62; c.stroke(path); c.strokeStyle = '#ffb3ba'; c.lineWidth = h * 0.16; c.globalAlpha = 0.9; c.translate(0, -h * 0.42); c.stroke(path); c.restore()
    if (k === 'hold') words(to.title, W / 2, H / 2, M * 0.32, W * 0.86, { scale: Math.max(0, BACK(part(p, 0, 0.7), 2)) })
    if (k === 'out') words(to.title, W / 2, H / 2, M * 0.32, W * 0.86, { scale: 1 - part(p, 0, 0.12) })
    if (k !== 'hold') { const [x, y, d] = where(s); buddy(x, y + h * 0.62, h * 1.15, { col: CREAM, flip: 1, look: [d, 0], rot: d * 0.16 + Math.sin(t * 34) * 0.06, sq: 1 + Math.sin(t * 40) * 0.05 }) }
  }],

  envelope: [[640, 460, 600], (k, p, t, to) => {
    const cx = W / 2, cy = H * 0.52
    const flap = (i, a) => {
      if (a <= 0) return
      const e = 30, P = [[[-e, -e], [-e, H + e], [mix(-e, cx + W * 0.03, a), cy]], [[W + e, -e], [W + e, H + e], [mix(W + e, cx - W * 0.03, a), cy]], [[-e, H + e], [W + e, H + e], [cx, mix(H + e, cy - H * 0.04, a)]], [[-e, -e], [W + e, -e], [cx, mix(-e, cy + H * 0.1, a)]]][i]
      poly(...P); fill(['#efe5e4', '#efe5e4', CREAM, '#fff8f7'][i]); line(LINE * 1.3)
    }
    const close = (i) => (k === 'in' ? BACK(part(p, [0, 0.1, 0.3, 0.52][i], [0.42, 0.52, 0.74, 0.96][i]), 0.8) : k === 'out' ? 1 - BOTH(part(p, [0.34, 0.26, 0.16, 0][i], [1, 0.92, 0.8, 0.6][i])) : 1)
    if (k === 'hold' || (k === 'in' && p > 0.97)) flat(CREAM)
    for (let i = 0; i < 4; i++) flap(i, close(i))
    const seal = cy + H * 0.1, r = M * 0.13
    if (k === 'hold') { const z = part(p, 0, 0.26), on = z >= 1; if (on) { at(cx, seal, 0, 1, 1, () => { c.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * TAU, R = r * (1 + 0.07 * Math.sin(i * 2.1) + 0.05 * Math.cos(i * 1.3)); c.lineTo(Math.cos(a) * R, Math.sin(a) * R) } c.closePath(); fill(ROSE); line(); disc(0, 0, r * 0.76); line(LINE * 0.7, WINE) }) } buddy(cx, seal + r * 0.62 - (1 - z * z) * H * 0.7, r * 1.25, { sq: on ? mix(0.7, 1, BACK(part(p, 0.26, 0.5), 3)) : 1.14, happy: p > 0.6 ? 1 : 0 }); words(to.title, cx, H * 0.2, M * 0.17, W * 0.8, { scale: Math.max(0, BACK(part(p, 0.26, 0.55), 2)), col: PINK, lines: 1 }) }
    if (k === 'out') { const g = IN(part(p, 0, 0.75)); buddy(cx + g * W * 0.2, seal + r * 0.62 - g * H * 1.3, r * 1.25, { happy: 1, spin: g * 6 }) }
  }],

  headset: [[560, 460, 640], (k, p, t, to) => {
    const y = k === 'in' ? mix(-H * 1.25, 0, DROP(part(p, 0, 1))) : 0, r = Math.min(W * 0.21, H * 0.33), gap = W > H ? [r * 1.18, 0] : [0, r * 1.18]
    c.save(); c.translate(0, y)
    c.beginPath(); c.roundRect(-40, -60, W + 80, H + (k === 'in' && p < 0.99 ? 60 : 140), M * 0.14); fill(DARK); line(LINE * 2); box(W * 0.5 - M * 0.2, H * 0.035, M * 0.4, M * 0.02, 99); fill(PINK)
    for (const d of [-1, 1]) { const x = W / 2 + d * gap[0], yy = H / 2 + d * gap[1]; disc(x, yy, r * 1.1); fill(WINE); line(LINE * 1.2); disc(x, yy, r); fill(INK); line(LINE * 0.8, PINK)
      if (k !== 'out') { c.save(); disc(x, yy, r * 0.97); c.clip(); const up = k === 'hold' ? BACK(part(p, d < 0 ? 0 : 0.08, 0.4), 1.6) * (1 - IN(part(p, 0.82, 1))) : 0; buddy(x, yy + mix(r * 2.6, r * 0.78, up), r * 1.25, { look: [-d * 0.9, Math.sin(p * 9) * 0.4], blink: p > 0.6 && p < 0.68 ? 1 : 0 }); c.restore() } }
    c.restore()
    if (k === 'out') { const R = p < 0.24 ? r * 0.97 * OUT(p / 0.24) : mix(r * 0.97, Math.hypot(W, H) * 0.62, IN(part(p, 0.2, 1))); for (const d of [-1, 1]) if (p < 0.6 && R > 1) { disc(W / 2 + d * gap[0], H / 2 + d * gap[1], R); line(LINE * 2.4, PINK) } hole(() => { c.beginPath(); for (const d of [-1, 1]) { const x = W / 2 + d * gap[0], yy = H / 2 + d * gap[1]; c.moveTo(x + R, yy); c.arc(x, yy, R, 0, TAU) } }) }
  }],
}
function setup(ctx, w, h) { c = ctx; W = w; H = h; M = Math.min(w, h); LINE = clamp(M * 0.0065, 3, 8) }
function draw(name, k, p, t, to) { c.clearRect(0, 0, W, H); c.save(); SCENES[name][1](k, clamp(p), t, to); c.restore() }

/* ── playing them ── */
const TITLES = { '/': 'Home', '/work': 'All work', '/folders': 'Folders', '/about': 'About', '/skills': 'Skills', '/experience': 'Experience', '/education': 'Education', '/resume': 'Resume', '/services': 'What I do', '/process': 'Process', '/contact': 'Contact', '/vr': 'VR room' }
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const sceneFor = (path) => (PLAY.find(([p]) => p === path) || PLAY.find(([p]) => p.endsWith('/*') && path.startsWith(p.slice(0, -1))) || ['', 'screen'])[1]
const clean = (p) => p.replace(/\/+$/, '') || '/'

const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d')
canvas.setAttribute('aria-hidden', 'true')
canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:100;display:none;touch-action:none'
document.body.append(canvas)
document.head.append(Object.assign(document.createElement('style'), { textContent: '.pt{display:none!important}html.page-changing .key-pet{display:none!important}' }))

let busy = false, passing = false, fast = 1, here = clean(location.pathname)

function size() {
  const w = innerWidth, h = innerHeight, d = Math.min(2, devicePixelRatio || 1, Math.max(1, Math.sqrt(4e6 / (w * h)))) // very big screens are drawn a little softer, so it stays smooth
  canvas.width = Math.round(w * d); canvas.height = Math.round(h * d)
  ctx.setTransform(d, 0, 0, d, 0, 0); setup(ctx, w, h)
}
/** plays one part of a scene. `until` keeps a hold going a little longer while the new page is still loading */
const play = (name, k, ms, to, until) => new Promise((done) => {
  let p = 0, last = performance.now(), extra = 0
  const t0 = last
  const frame = (now) => {
    if (innerWidth !== play.w || innerHeight !== play.h) { play.w = innerWidth; play.h = innerHeight; size() }
    const dt = Math.min(50, now - last); last = now; p += (dt * fast) / ms
    draw(name, k, p, (now - t0) / 1000, to)
    if (p < 1) return requestAnimationFrame(frame)
    if (until && !until() && (extra += dt) < 1200) return requestAnimationFrame(frame)
    done()
  }
  draw(name, k, 0, 0, to); requestAnimationFrame(frame)
})
const start = () => { busy = true; fast = 1; play.w = innerWidth; play.h = innerHeight; size(); canvas.style.display = 'block'; document.documentElement.classList.add('page-changing') }
const stop = () => { busy = false; canvas.style.display = 'none'; canvas.width = canvas.height = 0; document.documentElement.classList.remove('page-changing') }
// the page's own code has arrived (its loading placeholder is gone)
const ready = () => { const m = document.getElementById('main'); return !m || !m.querySelector('.sk-page, [aria-label="Loading page"]') }

function details(path, link) {
  const slug = decodeURIComponent(path.split('/')[2] || '').replace(/-/g, ' ')
  const name = link?.querySelector('h2, h3, h4, .pj-next-title, strong, b')?.textContent.trim()
  const pic = path.startsWith('/work/') ? [...(link?.querySelectorAll('img') || [])].find((i) => i.complete && i.naturalWidth) : null
  return { title: TITLES[path] || (slug && name && name.length < 40 ? name : slug) || 'Lost', image: pic ? Object.assign(pic, {}) && { el: pic, width: pic.naturalWidth, height: pic.naturalHeight } : null }
}

async function change(path, link, go) {
  const name = sceneFor(path), [a, b, d] = SCENES[name][0], to = details(path, link)
  if (to.image) to.image = await createImageBitmap(to.image.el).catch(() => null)
  start()
  try {
    if (go) { await play(name, 'in', a, to); passing = true; try { go() } finally { passing = false } }
    await play(name, 'hold', go ? b : b * 0.7, to, ready)
    await play(name, 'out', d, to)
  } finally { stop() }
}

// 1. links: hold the click, play the first half, then let it through
document.addEventListener('click', (e) => {
  if (passing || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const link = e.target.closest?.('a[href]')
  if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download') || link.origin !== location.origin) return
  const path = clean(link.pathname)
  if (busy) { e.preventDefault(); e.stopPropagation(); return }
  if (path === clean(location.pathname) || calm.matches) return
  e.preventDefault(); e.stopPropagation()
  change(path, link, () => { here = path; link.isConnected ? link.click() : location.assign(link.href) })
}, true)
// 2. anything else that changes the page (back and forward, picking a CD on the desk): start covered, then open
const moved = () => { const path = clean(location.pathname); if (path === here) return; here = path; if (!busy && !calm.matches && !document.hidden) change(path, null, null) }
for (const m of ['pushState', 'replaceState']) { const real = history[m]; history[m] = function (...a) { const r = real.apply(this, a); moved(); return r } }
addEventListener('popstate', moved)
// the character can ask for a page too (see buddy.js)
addEventListener('change-page', (e) => {
  const path = clean(e.detail); if (busy || path === clean(location.pathname)) return
  const open = () => { here = path; history.pushState({ usr: null, key: Math.random().toString(36).slice(2, 10), idx: (history.state?.idx ?? 0) + 1 }, '', path); dispatchEvent(new PopStateEvent('popstate', { state: history.state })) }
  calm.matches ? open() : change(path, null, open)
})
// 3. in a hurry? a tap or a key speeds it up
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => { if (busy) fast = 2.6 }, { passive: true })
document.fonts?.load('40px Milany').catch(() => {})
