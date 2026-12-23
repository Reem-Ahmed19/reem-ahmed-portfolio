/*
  The character's tricks. buddy.js loads this file the first time somebody asks for one.
  Every trick is a small play: `await run(ms, (k) => …)` moves things while k goes from 0 to 1.
  A = the character (x, y = its feet, rot, big, sx, sy, hide, joy, look, eye).
  To add a trick, write a function and put it in TRICKS at the bottom. Its words are in buddy-lines.js.
*/
const PINK = '#ff98a2', HOT = '#ff5f73', CREAM = '#f6efee', ROSE = '#a94f5b', PLUM = '#5d3543', SUN = '#f2c063', INK = '#0b0a0a'
const O = `stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"`
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + Math.random() * (b - a)
const io = (k) => k * k * (3 - 2 * k), out = (k) => 1 - (1 - k) ** 3, into = (k) => k * k, back = (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2
const drop = (k) => { for (let a = 0, b = 1; ; a += b, b /= 2) if (k >= (7 - 4 * a) / 11) return b * b - ((11 - 6 * a - 11 * k) / 4) ** 2 } // falls and bounces
const NS = 'http://www.w3.org/2000/svg'

/** everything a trick can use. `me` comes from buddy.js: { A, S, body, path, mark, wear, speak, floor, say } */
export function makeStage(me) {
  const { A, S } = me, u = S / 56, layers = [8998, 9002].map((z) => { const d = document.createElement('div'); d.setAttribute('aria-hidden', 'true'); d.style.cssText = `position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:${z}`; document.body.append(d); return d })
  let jobs = [], time = performance.now(), dead = false; const undo = []
  const st = {
    A, S, u, W: innerWidth, H: innerHeight, me, back: layers[0], front: layers[1], undo,
    get F() { return me.floor() },
    /** moves something for `ms`; f gets 0 → 1 */
    run: (ms, f = () => {}, ease = (k) => k) => new Promise((ok, no) => dead ? no('stop') : jobs.push({ t0: time, ms, f, ease, ok, no })),
    tick(now) { time = now; for (const j of [...jobs]) { const k = clamp((now - j.t0) / j.ms, 0, 1); j.f(j.ease(k), k); if (k === 1) { jobs.splice(jobs.indexOf(j), 1); j.ok() } } },
    stop() { dead = true; const old = jobs; jobs = []; old.forEach((j) => j.no('stop')); undo.forEach((f) => f()); layers.forEach((l) => l.remove()); me.path.setAttribute('d', me.mark) },
    /** a drawn thing: w,h on the screen, box = its own coordinates, ax/ay = the point that is placed */
    prop(layer, w, h, box, inner, ax = 0.5, ay = 1) {
      const e = document.createElementNS(NS, 'svg'); e.setAttribute('viewBox', box); e.innerHTML = inner
      e.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${h}px;overflow:visible;transform-origin:${ax * 100}% ${ay * 100}%;transform:scale(0)`
      layer.append(e)
      e.at = (x, y, r = 0, sx = 1, sy = sx) => { e.style.transform = `translate(${(x - w * ax).toFixed(1)}px,${(y - h * ay).toFixed(1)}px) rotate(${r.toFixed(1)}deg) scale(${sx.toFixed(3)},${sy.toFixed(3)})`; return e }
      return e
    },
    dim(v = 0.6) { const d = document.createElement('div'); d.style.cssText = 'position:absolute;inset:0;background:#0b0508;opacity:0;transition:opacity .4s'; layers[0].prepend(d); requestAnimationFrame(() => (d.style.opacity = v)); return () => (d.style.opacity = 0) },
    /** a comic word on a spiky star */
    word(text, x, y, size = 46, color = PINK) {
      const n = 15, w = size * (1.5 + text.length * 0.62), h = size * 2.3, p = Array.from({ length: n * 2 }, (_, i) => { const a = (i / n) * Math.PI, r = i % 2 ? 0.74 : 1; return `${(Math.cos(a) * w * 0.6 * r).toFixed(0)},${(Math.sin(a) * h * 0.6 * r).toFixed(0)}` }).join(' ')
      const e = st.prop(st.front, w, h, `${-w / 2} ${-h / 2} ${w} ${h}`, `<polygon points="${p}" fill="${color}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><text text-anchor="middle" y="${size * 0.35}" font-family="Milany, 'Arial Black', sans-serif" font-size="${size}" fill="${CREAM}" stroke="${INK}" stroke-width="8" paint-order="stroke" stroke-linejoin="round">${text}</text>`, 0.5, 0.5)
      x = clamp(x, w * 0.62, st.W - w * 0.62); y = Math.max(h * 0.65, y)
      const t = (s, r) => `translate(${x - w / 2}px,${y - h / 2}px) rotate(${r}deg) scale(${s})`
      e.animate([{ transform: t(0, -30) }, { transform: t(1.2, 6), offset: 0.16 }, { transform: t(1, -5), offset: 0.26 }, { transform: t(1.03, -3), offset: 0.82 }, { transform: t(0, 14) }], { duration: 1300, easing: 'ease-out', fill: 'forwards' })
    },
    puff(x, y, n = 8, r = 60, color = CREAM) {
      for (let i = 0; i < n; i++) { const d = rnd(14, 30) * u, a = (i / n) * 6.28 + rnd(-0.3, 0.3), e = document.createElement('i'); e.style.cssText = `position:absolute;left:${x - d / 2}px;top:${y - d / 2}px;width:${d}px;height:${d}px;border-radius:50%;background:${color};border:3px solid ${INK};box-sizing:border-box`; layers[1].append(e)
        e.animate([{ transform: 'scale(.3)' }, { transform: `translate(${Math.cos(a) * r * u}px,${Math.sin(a) * r * 0.8 * u}px) scale(1.2)`, offset: 0.55 }, { transform: `translate(${Math.cos(a) * r * 1.25 * u}px,${Math.sin(a) * r * u}px) scale(0)` }], { duration: rnd(480, 760), easing: 'ease-out' }).onfinish = () => e.remove() }
    },
    /** little logos everywhere */
    bits(x, y, n = 16) {
      for (let i = 0; i < n; i++) { const e = st.prop(layers[1], 17 * u, 17 * u, '41 41 145 148', `<path d="${me.mark}" fill="${[PINK, CREAM, HOT, SUN][i % 4]}" stroke="${INK}" stroke-width="12" paint-order="stroke"/>`, 0.5, 0.5), dx = rnd(-190, 190) * u, dy = rnd(-230, -70) * u, r = rnd(-500, 500)
        e.animate([{ transform: `translate(${x}px,${y}px) scale(.2)` }, { transform: `translate(${x + dx * 0.7}px,${y + dy}px) rotate(${r * 0.6}deg)`, offset: 0.4, easing: 'ease-in' }, { transform: `translate(${x + dx}px,${y + 160}px) rotate(${r}deg) scale(.6)` }], { duration: rnd(1000, 1500), easing: 'cubic-bezier(.1,.7,.4,1)' }).onfinish = () => e.remove() }
    },
    /** runs along the floor */
    async dash(to, v = 620) { const x0 = A.x, d = Math.abs(to - x0); if (d < 3) return; const s = Math.sign(to - x0); await st.run((d / v) * 1000 + 120, (k, t) => { A.x = mix(x0, to, k); A.y = st.F - Math.abs(Math.sin((d * t) / 26)) * 9 * u; A.rot = s * 9 + Math.sin((d * t) / 26) * 6; A.look = [s * 9, 0] }, io); A.rot = 0; A.look = null },
    async leap(x, y, h, ms, { spin = 0, big = A.big, hide } = {}) { const x0 = A.x, y0 = A.y, b0 = A.big; await st.crouch(); A.o = '50% 55%'; await st.run(ms, (k) => { A.x = mix(x0, x, k); A.y = mix(y0, y, k) - 4 * h * k * (1 - k); A.rot = spin * 360 * io(k); A.big = mix(b0, big, k); A.sy = 1 + 0.12 * Math.abs(1 - 2 * k); A.sx = 1 / A.sy }); A.rot = 0; A.sx = A.sy = 1; A.o = '50% 100%'; if (hide) A.hide = true; else await st.land() },
    crouch: (ms = 170) => st.run(ms, (k) => { A.sy = 1 - 0.3 * Math.sin(k * Math.PI * 0.75); A.sx = 2 - A.sy }),
    async land(ms = 260) { await st.run(ms, (k) => { A.sy = 1 - 0.3 * Math.sin(k * Math.PI) * (1 - k * 0.3); A.sx = 2 - A.sy }); A.sx = A.sy = 1 },
    async size(b, ms = 260) { const b0 = A.big; await st.run(ms, (k) => { A.big = mix(b0, b, k) }, back) },
    shake(n = 10, ms = 420) { layers[1].animate(Array.from({ length: 9 }, (_, i) => ({ transform: `translate(${(i % 2 ? -1 : 1) * n * (1 - i / 8)}px,${(i % 3 - 1) * n * (1 - i / 8)}px)` })), ms) },
  }
  return st
}

/* ── 1. The hat: jumps in here, comes out over there ── */
async function hat(st) {
  const { A, run, u, W } = st, big = 1.35, hw = 104 * u, hh = 92 * u
  const make = () => ({
    b: st.prop(st.back, hw, hh, '0 0 180 160', `<ellipse cx="90" cy="26" rx="94" ry="24" fill="${PINK}" ${O}/><ellipse cx="90" cy="26" rx="58" ry="12" fill="#1b0d14" ${O} stroke-width="5"/>`),
    f: st.prop(st.front, hw, hh, '0 0 180 160', `<path d="M34 34 30 140q60 20 120 0L146 34q-56 14-112 0z" fill="${PLUM}" ${O}/><path d="M34 48l-1 26q57 18 114 0l-1-26q-56 16-112 0z" fill="${CREAM}" ${O}/><path d="M-4 26a94 24 0 0 0 188 0q-4 32-94 32T-4 26z" fill="${ROSE}" ${O}/><path d="M-4 26a94 24 0 0 0 188 0a94 24 0 0 1-36 16a58 12 0 0 0-116 0a94 24 0 0 1-36-16z" fill="${PINK}"/><path d="M48 92l-1 34" stroke="#8a5160" stroke-width="8" stroke-linecap="round"/>`),
  })
  const both = (h, ...a) => { h.b.at(...a); h.f.at(...a) }, m = Math.min(110 * u, W * 0.24)
  await st.dash(clamp(A.x, m, W - m)); await st.size(big)
  const from = A.x, side = from > W / 2 ? -1 : 1, hx = from + side * m, one = make()
  await run(620, (k) => both(one, hx, mix(-60, st.F, k)), drop); st.puff(hx, st.F - 8, 5, 40)
  await st.run(300); await st.leap(hx, st.F - hh * 0.55, 130 * u, 560, { spin: side, big: 0.5, hide: true })
  await run(900, (k, t) => both(one, hx, st.F - Math.abs(Math.sin(t * 15)) * 8 * u, Math.sin(t * 34) * 9 * (1 - t * 0.3)))
  await run(200, (k) => both(one, hx, st.F, 0, 1 - k, 1 + k * 0.5)); st.puff(hx, st.F - hh * 0.5, 12, 80); both(one, 0, 0, 0, 0)
  await run(650)
  const tx = from > W / 2 ? m : W - m, two = make()
  A.x = tx; await run(330, (k) => both(two, tx, st.F, 0, k), back)
  await run(620, (k, t) => both(two, tx, st.F, Math.sin(t * 30) * 7, 1 + 0.12 * t, 1 - 0.22 * t))
  A.hide = false; A.y = st.F - hh * 0.5; A.big = 0.5; A.joy = true; both(two, tx, st.F, 0, 1)
  st.bits(tx, st.F - hh, 22); st.word('TA-DA!', tx + (tx > W / 2 ? -3 : 3) * m, st.F - 230 * u, 50 * u)
  await st.leap(tx + (tx > W / 2 ? -m : m), st.F, 220 * u, 900, { spin: tx > W / 2 ? -2 : 2, big })
  // a bow, with the hat on
  const y0 = st.F, bx = A.x
  two.b.remove(); await run(620, (k) => two.f.at(mix(tx, bx, k), mix(y0, y0 - st.S * big * 0.8 - hh * 0.6, k) - 4 * 110 * u * k * (1 - k), 180 * k, mix(1, 0.6, k)), io)
  await run(1000, (k, t) => { A.rot = Math.sin(Math.min(1, t * 1.6) * Math.PI) * -16; const a = (A.rot * Math.PI) / 180, r = st.S * big * 0.8 + hh * 0.6; two.f.at(bx + Math.sin(a) * r, y0 - Math.cos(a) * r, 180 + A.rot, 0.6) })
  A.rot = 0; await run(260, (k) => two.f.at(bx, y0 - st.S * big * 0.8 - hh * 0.6 - 60 * k, 180 + 200 * k, 0.6 * (1 - k)))
}

/* ── 2. Juggles her four CDs ── */
async function juggle(st) {
  const { A, run, u, W, S } = st, d = 56 * u, big = 1.45
  const L = [['UX', PINK, INK], ['UI', CREAM, INK], ['CODE', PLUM, PINK], ['BRAND', HOT, INK]]
  const disc = ([t, c, f]) => st.prop(st.front, d, d, '-52 -52 104 104', `<circle r="48" fill="${c}" ${O}/><path d="M0 0 41 15A44 44 0 0 1 28 34zM0 0-41-15A44 44 0 0 1-28-34z" fill="rgba(255,255,255,.5)"/><text y="-21" text-anchor="middle" font-family="Milany, 'Arial Black', sans-serif" font-size="${t.length > 2 ? 19 : 27}" fill="${f}">${t}</text><circle r="13" fill="${INK}"/><circle r="6" fill="${CREAM}"/>`, 0.5, 0.5)
  await st.dash(clamp(A.x, 130 * u, W - 130 * u)); await st.size(big); st.me.wear('')
  const D = L.map(disc), X = A.x, hand = () => st.F - S * big * 0.55, w = 50 * u, high = Math.min(250 * u, st.F - S * 2.4)
  let ph = 0, prev = 0
  const place = (e, p, up, r) => { // right hand → up → left hand → under
    if (p < 0.78) { const q = p / 0.78; e.at(X + w * (1 - 2 * q), hand() - 4 * up * q * (1 - q), r) } else { const q = (p - 0.78) / 0.22; e.at(X - w + 2 * w * q, hand() + Math.sin(q * Math.PI) * 12 * u, r) }
  }
  await run(5200, (k, t) => {
    const speed = mix(0.62, 1.35, t); ph += ((t - prev) * 5.2) * speed; prev = t
    D.forEach((e, i) => { const start = i * 0.045; if (t < start) return; place(e, (ph + i / 4) % 1, high * 0.72 * Math.min(1, (t - start) * 9 + 0.2), ph * 420 + i * 90) })
    A.look = [Math.sin(ph * 6.28) * 8, -9]; A.sy = 1 + Math.sin(ph * 25) * 0.05; A.sx = 2 - A.sy; A.rot = Math.sin(ph * 12.5) * 4; A.joy = t > 0.55 && t < 0.8
  })
  // everything up, then a tower on its head
  A.rot = 0; await st.crouch(); A.look = [0, -10]; A.sx = A.sy = 1
  const from = D.map((e, i) => { const p = (ph + i / 4) % 1; return X + (p < 0.78 ? w * (1 - 2 * (p / 0.78)) : 0) })
  await run(420, (k) => D.forEach((e, i) => e.at(from[i], mix(hand(), -70, k), 500 * k)), out)
  const top = (i) => st.F - S * big * 0.98 - 5 * u - i * 11 * u
  for (let i = 0; i < 4; i++) { await run(300, (k) => D[i].at(X, mix(-70, top(i), k), 0, 1, mix(1, 0.24, k)), into); await run(120, (k) => { A.sy = 1 - 0.16 * Math.sin(k * Math.PI); A.sx = 2 - A.sy; for (let j = 0; j <= i; j++) D[j].at(X, top(j) + 11 * u * Math.sin(k * Math.PI), 0, 1, 0.24) }) }
  A.joy = true; st.word('WOW', X, st.F - 300 * u, 46 * u, SUN); st.bits(X, top(5), 12)
  await run(1300, (k, t) => { const a = Math.sin(t * 13) * 7 * t; A.rot = a * 0.6; D.forEach((e, i) => e.at(X + a * (i + 2) * 1.1 * u, top(i), a, 1, 0.24)) })
  A.joy = false; A.rot = 0; A.look = [0, -6]
  await run(900, (k, t) => D.forEach((e, i) => { const s = i % 2 ? 1 : -1, b = drop(Math.min(1, t * 1.5)); e.at(X + s * (40 + t * (W * 0.7 + i * 40)), mix(top(i), st.F - d / 2, b), s * t * 900, 1, mix(0.24, 1, Math.min(1, t * 4))) }))
}

/* ── 3. The cannon ── */
async function cannon(st) {
  const { A, run, u, W, H, S } = st, k0 = Math.min(1, W / 560) * u, cw = 210 * k0, ch = 158 * k0
  const dir = A.x < W / 2 ? 1 : -1, cx = dir > 0 ? cw * 0.62 : W - cw * 0.62, big = 1.35
  await st.dash(clamp(cx + dir * cw * 0.95, S, W - S)); await st.size(big)
  const e = st.prop(st.back, cw, ch, '0 0 210 158', `<g class="g"><path d="M58 64q-18-8-14-30" fill="none" ${O} stroke-width="13"/><path class="fu" d="M58 64q-18-8-14-30" fill="none" stroke="${CREAM}" stroke-width="5" stroke-linecap="round" pathLength="1" stroke-dasharray="1"/><rect x="40" y="60" width="152" height="66" rx="30" fill="${PLUM}" ${O}/><path d="M86 60v66M140 60v66" stroke="${PINK}" stroke-width="13"/><rect x="176" y="52" width="24" height="82" rx="11" fill="${PINK}" ${O}/></g><path d="M44 154 84 96l44 58z" fill="${ROSE}" ${O}/><circle cx="84" cy="118" r="35" fill="${CREAM}" ${O}/><path d="M84 83v70M49 118h70M59 93l50 50M109 93l-50 50" ${O} stroke-width="5"/><circle cx="84" cy="118" r="10" fill="${HOT}" ${O}/>`, 84 / 210, 1)
  const barrel = (a) => e.querySelector('.g').setAttribute('transform', `rotate(${a} 84 104)`), at = (x, r = 0, q = 1) => e.at(x, st.F, r, dir * q, 1 / q)
  barrel(0); await run(800, (k) => at(mix(cx - dir * cw * 1.6, cx, k)), out)
  const ang = -46, ra = (ang * Math.PI) / 180, mouth = [cx + dir * (Math.cos(ra) * 116 + Math.sin(ra) * 10) * k0, st.F - (54 + Math.sin(-ra) * 116 + 10) * k0]
  await run(420, (k) => barrel(ang * k), back)
  await st.leap(mouth[0], mouth[1] + 10 * u, 120 * u, 620, { big: 0.55, hide: true })
  // the fuse
  const fu = e.querySelector('.fu'), spark = st.prop(st.front, 58 * u, 58 * u, '-20 -20 40 40', `<path d="M0-18 5-5 18 0 5 5 0 18-5 5-18 0-5-5z" fill="${SUN}" stroke="${INK}" stroke-width="3"/>`, 0.5, 0.5), g = e.querySelector('.g'), len = fu.getTotalLength()
  await run(1100, (k, t) => { fu.style.strokeDashoffset = k; const p = fu.getPointAtLength(len * (1 - k)), a = ra, dx = p.x - 84, dy = p.y - 104; spark.at(cx + dir * (Math.cos(a) * dx - Math.sin(a) * dy) * k0, st.F - (54 - (Math.sin(a) * dx + Math.cos(a) * dy)) * k0, t * 900, 0.8 + 0.4 * Math.sin(t * 50)); at(cx, Math.sin(t * 60) * t * 1.5, 1 + 0.06 * t) })
  spark.remove(); await run(140, (k) => at(cx - dir * 10 * k * u, 0, 1 + 0.18 * k))
  st.word('BOOM!', mouth[0] + dir * 90 * u, mouth[1] - 20 * u, 64 * u, SUN); st.puff(mouth[0], mouth[1], 14, 120); st.shake(16)
  A.hide = false; A.o = '50% 55%'; A.joy = false; let puffAt = 0
  const p0 = [...mouth], p1 = [dir > 0 ? W * 0.94 : W * 0.06, -S * 2.5]
  at(cx, 0, 1); run(520, (k) => at(cx - dir * 46 * u * Math.sin(k * Math.PI) * (1 - k * 0.4), -dir * 7 * Math.sin(k * Math.PI)), out).catch(() => {})
  await run(1050, (k, t) => { A.x = mix(p0[0], p1[0], t); A.y = mix(p0[1], p1[1], t ** 0.8); A.rot = dir * 900 * t; A.big = mix(0.7, 1.8, t); if (t > puffAt) { puffAt = t + 0.07; st.puff(A.x, A.y, 2, 16) } })
  run(600, (k) => at(mix(cx, cx - dir * cw * 2, k)), into).catch(() => {})
  A.rot = 0; A.big = big; await run(750)
  // and slowly down again
  const pw = 190 * u, ph = 150 * u, c = st.prop(st.back, pw, ph, '0 0 220 174', `<path d="M14 84 110 170 206 84M78 84l32 86 32-86" fill="none" ${O} stroke-width="4"/><path d="M8 88C8-24 212-24 212 88q-17-17-34 0-17-17-34 0-17-17-34 0-17-17-34 0-17-17-34 0-17-17-34 0z" fill="${PINK}" ${O}/><path d="M76 88C76 40 92 6 110 4c18 2 34 36 34 84q-17-17-34 0-17-17-34 0z" fill="${CREAM}" ${O}/>`)
  const lx = dir > 0 ? W - pw * 0.8 : pw * 0.8; A.o = '50% 0%'
  await run(3600, (k, t) => { const a = Math.sin(t * 13) * 15 * (1 - t * 0.55); A.x = lx + Math.sin(t * 13) * 34 * u * (1 - t * 0.5); A.y = mix(-S, st.F, t); A.rot = -a; A.look = [Math.sin(t * 13) * 8, 7]; c.at(A.x, A.y - S * big * 0.94, a * 0.6) })
  A.o = '50% 100%'; A.rot = 0; A.look = null; A.joy = true; st.puff(A.x, st.F - 6, 5, 40); const cy = st.F - S * big * 0.94
  await Promise.all([st.land(), run(700, (k) => c.at(A.x + dir * 50 * k * u, cy + 60 * u * k, dir * 50 * k, 1 - k, 1 - k * 0.7), into)])
}

/* ── 4. Turns into other things ── */
const SHAPES = {
  cursor: ['M52 44 52 172 84 142 106 188 132 176 110 132 154 130Z', [-23, 40]],
  heart: ['M113.5 186C60 148 44 118 44 88 44 62 62 46 82 46 97 46 108 54 113.5 66 119 54 130 46 145 46 165 46 183 62 183 88 183 118 167 148 113.5 186Z', [-2.5, 22]],
  bulb: ['M113.5 44C76 44 52 70 52 102 52 126 66 138 78 150 84 156 86 162 86 168L86 188 141 188 141 168C141 162 143 156 149 150 161 138 175 126 175 102 175 70 151 44 113.5 44Z', [-2.5, 28]],
  star: [`M${Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2, r = i % 2 ? 40 : 78; return `${(113.5 + Math.cos(a) * r).toFixed(1)} ${(120 + Math.sin(a) * r).toFixed(1)}` }).join('L')}Z`, [-2.5, 46]],
}
const N = 180
function points(d) { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); const l = p.getTotalLength(); return Array.from({ length: N }, (_, i) => { const q = p.getPointAtLength((l * i) / N); return [q.x, q.y] }) }
/** same number of points, turned so that every point has the shortest way to go */
function match(a, b) { let best = 1e12, res = b; for (const l of [b, [...b].reverse()]) for (let s = 0; s < N; s += 3) { let sum = 0; for (let i = 0; i < N; i += 4) { const q = l[(i + s) % N]; sum += (a[i][0] - q[0]) ** 2 + (a[i][1] - q[1]) ** 2 } if (sum < best) { best = sum; res = a.map((_, i) => l[(i + s) % N]) } } return res }
async function shapes(st) {
  const { A, run, u, W, S } = st, big = Math.min(3, (st.H * 0.4) / S)
  const light = st.dim(0.55); await st.dash(clamp(A.x, S * big * 0.75, W - S * big * 0.75)); await st.size(big, 420); st.me.wear('')
  const logo = points(st.me.mark); let now = logo, eye = [0, 0]
  const become = async (d, e, spin = 1) => {
    const a = now, b = match(a, d ? points(d) : logo), e0 = eye, y0 = A.y; await st.crouch(200); A.o = '50% 50%'
    await run(640, (k, t) => { const q = clamp(back(t), -0.1, 1.12); st.me.path.setAttribute('d', 'M' + a.map((p, i) => `${mix(p[0], b[i][0], q).toFixed(1)} ${mix(p[1], b[i][1], q).toFixed(1)}`).join('L') + 'Z'); A.eye = [mix(e0[0], e[0], k), mix(e0[1], e[1], k)]; A.rot = spin * 360 * io(t); A.y = y0 - Math.sin(t * Math.PI) * 70 * u; A.sx = A.sy = 1 }, io)
    A.rot = 0; A.y = y0; A.o = '50% 100%'; now = b; eye = e; if (!d) st.me.path.setAttribute('d', st.me.mark); await st.land()
  }
  const ring = (x, y, c) => { const e = document.createElement('i'); e.style.cssText = `position:absolute;left:${x - 40}px;top:${y - 40}px;width:80px;height:80px;border-radius:50%;border:6px solid ${c};box-sizing:border-box`; st.back.append(e); e.animate([{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(1.9)', opacity: 0 }], { duration: 620, easing: 'ease-out' }).onfinish = () => e.remove() }
  await become(...SHAPES.cursor) // it clicks twice
  for (let i = 0; i < 2; i++) { await run(230, (k) => { A.sx = A.sy = 1 - 0.14 * Math.sin(k * Math.PI) }); ring(A.x - S * big * 0.42, A.y - S * big * 0.97, PINK) } await run(260)
  await become(...SHAPES.heart, -1); A.joy = true // it beats
  for (let i = 0; i < 3; i++) { await run(420, (k) => { A.sx = A.sy = 1 + 0.16 * Math.sin(k * Math.PI) ** 2 }); if (i < 2) st.puff(A.x, A.y - S * big * 0.55, 6, 110, HOT) } A.joy = false
  await become(...SHAPES.bulb) // it has an idea
  const glow = document.createElement('i'), r = S * big * 1.7; glow.style.cssText = `position:absolute;left:${A.x - r}px;top:${A.y - S * big * 0.55 - r}px;width:${2 * r}px;height:${2 * r}px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,214,130,.75),rgba(255,152,162,.25) 55%,transparent);opacity:0`; st.back.append(glow)
  await run(800, (k, t) => { const on = [0, 1, 0, 1, 0.3, 1, 1, 1][Math.min(7, Math.floor(t * 12))]; glow.style.opacity = on; st.me.path.setAttribute('fill', on > 0.5 ? '#ffd98f' : PINK); A.look = [0, -6] })
  st.word('IDEA!', A.x, A.y - S * big * 1.35, 42 * u); await run(900); glow.remove(); st.me.path.setAttribute('fill', PINK); A.look = null
  await become(...SHAPES.star, 2); st.bits(A.x, A.y - S * big * 0.6, 20); A.joy = true; A.o = '50% 53%'; await run(900, (k) => { A.rot = 360 * k; A.sx = A.sy = 1 + 0.12 * Math.sin(k * Math.PI) }, io); A.rot = 0; A.o = '50% 100%'; A.sx = A.sy = 1
  await become('', [0, 0], -1); light()
}

/* ── 5. Turns gravity off, for the whole page ── */
async function gravity(st) {
  const { A, run, u, W, H, S } = st, ms = 6400, big = 1.6
  await st.dash(clamp(A.x, W * 0.2, W * 0.8)); await st.size(big)
  st.me.wear(`<circle cx="113" cy="78" r="84" fill="rgba(200,225,255,.16)" stroke="${INK}" stroke-width="15"/><circle cx="113" cy="78" r="84" fill="none" stroke="${CREAM}" stroke-width="7"/><path d="M58 46q14-24 38-31" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M113-8v-22" ${O}/><circle cx="113" cy="-36" r="9" fill="${HOT}" ${O}/>`)
  // a big switch
  const sw = st.prop(st.front, 70 * u, 70 * u, '0 0 120 120', `<rect x="8" y="78" width="104" height="38" rx="10" fill="${CREAM}" ${O}/><g class="l"><path d="M60 84V24" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="M60 84V24" stroke="${ROSE}" stroke-width="8" stroke-linecap="round"/><circle cx="60" cy="20" r="16" fill="${HOT}" ${O}/></g>`), sx = clamp(A.x + 78 * u, 0, W - 40 * u), lever = (a) => sw.querySelector('.l').setAttribute('transform', `rotate(${a} 60 88)`)
  lever(-38); await run(300, (k) => sw.at(sx, st.F, 0, k), back); await run(260); A.rot = 14; await run(170, (k) => lever(mix(-38, 38, k)), into); st.word('CLICK', sx, st.F - 130 * u, 28 * u); A.rot = 0
  // what floats: things that are on the screen right now, never one inside the other
  const got = [], q = 'h1, h2, h3, p, .btn, .vr-btn, .menu-btn, .chip, .pcard, .x-mini, .stack-card, .cert, .edu-card, .sk-card, .tl-card, .principle, .portrait, .hero-cases, .rail-cd, .field, .logo, .arc a, .brand, li'
  for (const e of document.querySelectorAll(q)) {
    if (got.length > 44) break
    if (e.closest('.bd, .bd-say, .marquee, .pj-lb') || got.some((g) => g.contains(e) || e.contains(g))) continue
    const r = e.getBoundingClientRect(); if (r.width < 20 || r.height < 10 || r.width > W * 0.96 || r.height > H * 0.8 || r.bottom < 10 || r.top > H - 10 || r.right < 10 || r.left > W - 10 || (e.checkVisibility && !e.checkVisibility({ opacityProperty: true, visibilityProperty: true }))) continue
    got.push(e)
  }
  got.forEach((e) => {
    const r = e.getBoundingClientRect(), toMid = Math.sign(W / 2 - (r.left + r.width / 2)) || 1, m = Math.min(1, 260 / r.width), dx = toMid * rnd(6, 60) * m, up = -clamp(rnd(30, 170), 0, Math.max(24, r.top - 10)), a = rnd(-26, 26) * m, t = (x, y, z, o, ez = 'ease-in-out') => ({ translate: `${x.toFixed(0)}px ${y.toFixed(0)}px`, rotate: `${z.toFixed(1)}deg`, offset: o, easing: ez })
    const an = e.animate([t(0, 0, 0, 0), t(dx * 0.6, up, a, 0.3), t(-dx * 0.3, up * 0.55, -a * 0.7, 0.55), t(dx, up * 0.9, a * 0.8, 0.8, 'cubic-bezier(.6,0,1,.6)'), t(0, 0, 0, 0.9, 'ease-out'), t(0, -13, -a * 0.12, 0.94, 'ease-in'), t(0, 0, 0, 0.97), t(0, 0, 0, 1)], { duration: ms + rnd(-250, 250) })
    st.undo.push(() => an.cancel())
  })
  // stars and a small planet
  const stars = Array.from({ length: 16 }, (_, i) => { const e = st.prop(st.back, 32 * u, 32 * u, '-20 -20 40 40', `<path d="M0-18 5-5 18 0 5 5 0 18-5 5-18 0-5-5z" fill="${[SUN, CREAM, PINK][i % 3]}" stroke="${INK}" stroke-width="4"/>`, 0.5, 0.5); return [e, rnd(0, W), rnd(H * 0.1, H), rnd(40, 170), rnd(0, 6)] })
  const pl = st.prop(st.back, 130 * u, 92 * u, '0 0 200 140', `<circle cx="100" cy="70" r="48" fill="${HOT}" ${O}/><path d="M62 52q36 14 78 0M56 84q44 16 88 0" fill="none" stroke="${PINK}" stroke-width="9" stroke-linecap="round"/><path d="M58 48C-10 66-4 100 62 98s150-46 138-66c-6-10-30-8-54 0" fill="none" stroke="${INK}" stroke-width="19" stroke-linecap="round"/><path d="M58 48C-10 66-4 100 62 98s150-46 138-66c-6-10-30-8-54 0" fill="none" stroke="${CREAM}" stroke-width="7" stroke-linecap="round"/>`, 0.5, 0.5)
  const x0 = A.x, y0 = A.y, mx = W / 2, my = H * 0.52; A.o = '50% 50%'; A.joy = true
  await run(ms * 0.8, (k, t) => {
    const f = io(Math.min(1, t * 3)), a = t * 7.5; A.x = mix(x0, mx + Math.sin(a) * W * 0.26, f); A.y = mix(y0, my + Math.sin(a * 2) * H * 0.16, f); A.rot = 720 * io(t); A.look = [Math.sin(a * 2) * 9, Math.cos(a) * 7]
    const show = Math.min(1, t * 6, (1 - t) * 8); stars.forEach(([e, X, Y, v, o]) => e.at(X + Math.sin(t * 5 + o) * 20, Y - v * t * 1.6, t * 200, show)); pl.at(mix(-90, W + 90, t), H * 0.24 + Math.sin(t * 6) * 26, -10 + t * 24); sw.at(sx, st.F - 150 * io(Math.min(1, t * 1.6)) * u, 200 * t)
    if (t > 0.5) A.joy = false
  })
  const y1 = A.y, xx = A.x; A.look = [0, 8]; await run(ms * 0.1, (k, t) => { A.y = mix(y1, st.F, k); A.rot = 720; sw.at(sx, mix(st.F - 150 * u, st.F, k), 200 * (1 - k)) }, into)
  A.x = xx; A.rot = 0; A.o = '50% 100%'; st.puff(A.x, st.F - 6, 8, 70); st.word('THUD', A.x, st.F - 190 * u, 40 * u, ROSE); st.shake(12); await st.land(420); lever(-38)
  await run(500); await run(240, (k) => sw.at(sx, st.F, 0, 1 - k))
}

/* ── 6. Rides a key through a loop ── */
async function skate(st) {
  const { A, run, u, W, S } = st, dir = A.x < W / 2 ? 1 : -1, F = st.F, R = Math.min(150 * u, (F - S * 1.4) / 2, W * 0.24), cx = W / 2, h = 27 * u, big = 1.35
  const off = dir > 0 ? -S * 2 : W + S * 2, end = dir > 0 ? W - Math.max(120 * u, W * 0.14) : Math.max(120 * u, W * 0.14), s = dir > 0 ? 0 : 1
  await st.dash(off, 900); A.big = big
  const d = `M${off} ${F - 3}L${cx} ${F - 3}A${R} ${R} 0 0 ${s} ${cx} ${F - 3 - 2 * R}A${R} ${R} 0 0 ${s} ${cx} ${F - 3}L${end} ${F - 3}`
  const tr = st.prop(st.back, W, st.H, `0 0 ${W} ${st.H}`, `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${17 * u}" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><path d="${d}" fill="none" stroke="${PINK}" stroke-width="${8 * u}" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`, 0, 0).at(0, 0), ps = [...tr.querySelectorAll('path')]
  await run(800, (k) => ps.forEach((p) => (p.style.strokeDashoffset = 1 - k)), io)
  const m = document.createElementNS(NS, 'path'); m.setAttribute('d', d); const len = m.getTotalLength()
  const b = st.prop(st.back, 98 * u, 37 * u, '0 0 160 60', `<circle cx="38" cy="46" r="12" fill="${SUN}" ${O}/><circle cx="122" cy="46" r="12" fill="${SUN}" ${O}/><rect x="6" y="8" width="148" height="32" rx="12" fill="${ROSE}" ${O}/><rect x="6" y="4" width="148" height="25" rx="11" fill="${CREAM}" ${O}/><path d="M64 17h32m-9-7 9 7-9 7" fill="none" ${O} stroke-width="5"/>`)
  const ride = (l) => { const p = m.getPointAtLength(l), q = m.getPointAtLength(Math.min(len, l + 2)), o = m.getPointAtLength(Math.max(0, l - 2)); let a = Math.atan2(q.y - o.y, q.x - o.x); if (dir < 0) a += Math.PI; return [p.x, p.y, a] }
  const jumpAt = (Math.abs(cx - off) + 2 * Math.PI * R + Math.abs(end - cx) * 0.25) / len
  A.o = '50% 100%'; let puffAt = 0
  await run(Math.max(2300, (len / 780) * 1000), (k, t) => {
    const [x, y, a] = ride(len * k), g = (a * 180) / Math.PI, j = clamp((k - jumpAt) / (0.94 - jumpAt), 0, 1), up = 4 * 105 * u * j * (1 - j), flip = Math.cos(j * Math.PI * 4)
    b.at(x + Math.sin(a) * up * 0.75, y - Math.cos(a) * up * 0.75, g + (j > 0 && j < 1 ? dir * Math.sin(j * 6.28) * 14 : 0), 1, j > 0 && j < 1 ? flip : 1)
    A.x = x + Math.sin(a) * (h + up * 1.15); A.y = y - Math.cos(a) * (h + up * 1.15); A.rot = g + dir * 6 * (j ? 0 : 1); A.look = [dir * 9, 0]; A.joy = j > 0 || (Math.abs(x - cx) < R && y < F - R)
    A.sy = 1 + (j > 0 && j < 1 ? 0.12 : -0.06); A.sx = 2 - A.sy; if (t > puffAt && j === 0) { puffAt = t + 0.05; st.puff(x - dir * 46 * u * Math.cos(a), y - dir * 46 * u * Math.sin(a), 1, 14) }
  }, (k) => (k < 0.75 ? k * 1.13 : 0.8475 + 0.1525 * out((k - 0.75) / 0.25)))
  A.look = null; A.rot = 0; st.word('NICE', A.x, F - 210 * u, 44 * u); st.bits(A.x, F - 80 * u, 14); A.joy = true
  const bx = A.x; run(500, (k) => ps.forEach((p) => (p.style.strokeDashoffset = -k)), io).catch(() => {})
  await run(700, (k, t) => { b.at(bx + dir * 60 * u * k, F - 4 * 90 * u * k * (1 - k), dir * 540 * k, 1 - into(k)); A.y = F - h * (1 - Math.min(1, t * 4)) }); A.sx = A.sy = 1; await run(500)
}

/* ── 7. Writes on the page with a giant pencil ── */
async function write(st) {
  const { A, run, u, W, H, S } = st, T = 'REEM', fs = Math.min(W * 0.27, H * 0.42, 300), base = H * 0.6, big = 1.3
  const light = st.dim(0.72)
  const e = st.prop(st.back, W, H, `0 0 ${W} ${H}`, [...T].map((c) => `<g><text y="${base}" font-family="Milany, 'Arial Black', sans-serif" font-size="${fs}" fill="${PINK}" fill-opacity="0" stroke="${PINK}" stroke-width="${5 * u}" stroke-linejoin="round" stroke-dasharray="${fs * 6.2}" stroke-dashoffset="${fs * 6.2}">${c}</text></g>`).join('') + `<text class="w" x="${W / 2}" y="${base + fs * 0.3}" text-anchor="middle" font-family="Poppins, sans-serif" font-weight="600" font-size="${fs * 0.17}" fill="${CREAM}" opacity="0">was here</text>`, 0, 0).at(0, 0)
  const g = [...e.querySelectorAll('g')], tx = g.map((q) => q.firstChild), ws = tx.map((t) => t.getComputedTextLength()), gap = fs * 0.03, all = ws.reduce((a, b) => a + b + gap, -gap); let X = (W - all) / 2
  const box = ws.map((w, i) => { const x = X; X += w + gap; tx[i].setAttribute('x', x); g[i].style.transformOrigin = `${x + w / 2}px ${base}px`; return [x, w] })
  const pen = st.prop(st.front, 34 * u, 210 * u, '0 0 44 272', `<path d="M4 206h36L22 268z" fill="#e8bd9c" ${O}/><path d="M15 246h14l-7 22z" fill="${INK}"/><rect x="4" y="44" width="36" height="164" fill="${SUN}" ${O}/><path d="M28 48v156" stroke="#c98d35" stroke-width="7"/><rect x="4" y="28" width="36" height="20" fill="${CREAM}" ${O}/><rect x="4" y="4" width="36" height="26" rx="9" fill="${HOT}" ${O}/>`, 0.5, 268 / 272)
  await st.dash(clamp(A.x, S, W - S)); await st.crouch()
  const lean = 34, la = (lean * Math.PI) / 180; let tip = [A.x - Math.sin(la) * 90 * u, st.F]
  const hold = (x, y, w = 0) => { tip = [x, y]; const a = la + w; pen.at(x, y, (a * 180) / Math.PI); A.x = x + Math.sin(a) * 116 * u; A.y = y - Math.cos(a) * 116 * u + S * big * 0.55; A.rot = 14 + w * 80 }
  const x0 = A.x, y0 = A.y; A.big = big; A.look = [-8, 9]
  const s0 = [box[0][0], base - fs * 0.35]; await run(620, (k) => { hold(mix(tip[0], s0[0], k), mix(tip[1], s0[1], k)); A.x = mix(x0, A.x, k); A.y = mix(y0, A.y, k) }, io)
  for (let i = 0; i < 4; i++) {
    const [x, w] = box[i], hh = fs * 0.7
    await run(780, (k, t) => { tx[i].setAttribute('stroke-dashoffset', fs * 6.2 * (1 - k)); hold(x + w * (0.5 + 0.48 * Math.sin(t * 19)), base - hh * (0.5 + 0.48 * Math.cos(t * 13)), Math.sin(t * 19) * 0.12) })
    tx[i].setAttribute('fill-opacity', 1); run(360, (k) => { g[i].style.transform = `scale(${1 + 0.16 * Math.sin(k * Math.PI)})` }).catch(() => {}); st.puff(x + w / 2, base - hh / 2, 5, 90, PINK)
  }
  await run(420, (k) => { e.querySelector('.w').setAttribute('opacity', k); hold(mix(tip[0], W / 2 + fs * 0.4, k), mix(tip[1], base + fs * 0.3, k), Math.sin(k * 40) * 0.05) }, io); A.look = null
  await run(300); const px = tip[0], py = tip[1]
  run(800, (k) => pen.at(px - 160 * k * u, py - 4 * 120 * u * k * (1 - k) + H * 0.6 * k * k, 34 - 500 * k)).catch(() => {})
  await st.leap(clamp(W / 2 + all * 0.3, S, W - S), st.F, 90 * u, 640, { spin: 1 }); A.joy = true; await run(1000)
  A.joy = false; e.querySelector('.w').setAttribute('opacity', 0); light()
  await Promise.all(g.map(async (q, i) => { await run(1 + i * 130); const r = rnd(-50, 50); st.puff(box[i][0] + box[i][1] / 2, base, 3, 40, PINK); await run(760, (k) => { q.style.transform = `translate(0,${-40 * Math.sin(k * 3.14) + H * k * k}px) rotate(${r * k}deg)` }) }))
}

/* ── 8. Comes very close to the glass ── */
async function giant(st) {
  const { A, run, u, W, H, S } = st, G = Math.min(W * 0.62, H * 0.86, 620) / S, big0 = A.big
  await st.dash(clamp(A.x, W * 0.3, W * 0.7)); await st.crouch(); A.sx = A.sy = 1
  const y0 = A.y; await run(420, (k) => { A.y = y0 - 70 * u * Math.sin(k * 2.2) + (H - y0 + S * 2.4) * into(k) }); await run(420)
  const light = st.dim(0.35); A.x = W / 2; A.big = G; const lo = H + S * G * 1.35, hi = H + S * G * 0.36; A.y = lo
  await run(900, (k) => { A.y = mix(lo, hi, k) }, back); await run(420)
  for (const l of [[-11, 0], [11, 0], [0, 0]]) { const a = A.look || [0, 0]; await run(330, (k) => { A.look = [mix(a[0], l[0], k), l[1]] }, io); await run(220) }
  const kx = W / 2 + S * G * 0.5, ky = H - S * G * 0.62
  const knock = async (n) => { await run(230, (k) => { A.sx = A.sy = 1 + 0.05 * n * Math.sin(k * Math.PI); A.rot = 3 * Math.sin(k * Math.PI) }); const e = document.createElement('i'); e.style.cssText = `position:absolute;left:${kx - 50}px;top:${ky - 50}px;width:100px;height:100px;border-radius:50%;border:7px solid ${CREAM};box-sizing:border-box`; st.front.append(e); e.animate([{ transform: 'scale(.15)', opacity: 1 }, { transform: 'scale(1.5)', opacity: 0 }], { duration: 480, easing: 'ease-out' }).onfinish = () => e.remove(); st.shake(4 * n, 260) }
  st.me.speak(st.me.say.knock, 2); await knock(1); await run(200); await knock(1.4); await run(560); await knock(3)
  // oh no
  const c = Math.min(W * 0.55, 420), rays = Array.from({ length: 11 }, (_, i) => { let a = (i / 11) * 6.28 + rnd(-0.2, 0.2), x = 0, y = 0, d = 'M0 0', L = rnd(90, 190); for (let j = 0; j < 4; j++) { a += rnd(-0.35, 0.35); x += (Math.cos(a) * L) / 4; y += (Math.sin(a) * L) / 4; d += `L${x.toFixed(0)} ${y.toFixed(0)}` } return d }).join(''), web = [42, 88].map((r) => `M${Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * 6.28, q = r * rnd(0.8, 1.15); return `${(Math.cos(a) * q).toFixed(0)} ${(Math.sin(a) * q).toFixed(0)}` }).join('L')}Z`).join('')
  const crack = st.prop(st.front, c, c, '-200 -200 400 400', `<path d="${rays}${web}" fill="none" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/><path d="${rays}${web}" fill="none" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"/>`, 0.5, 0.5); crack.at(kx, ky, 0, 1); st.word('CRACK', kx, ky - 150 * u, 50 * u, HOT); st.shake(18)
  await run(800, () => { A.look = [11, 0] }); await run(500, (k) => { A.look = [mix(11, -11, k), 0] }, io); st.me.speak(st.me.say.crack, 2); await run(2300, (k, t) => { A.look = [-11 + Math.sin(t * 6) * 2, -4] })
  light(); await run(620, (k) => { A.y = mix(hi, lo, k); A.sx = 1 }, into); A.look = null; A.rot = 0; A.sx = A.sy = 1
  await run(350); A.big = big0; A.x = clamp(kx, S, W - S); A.y = H + S * 1.5; await st.leap(A.x, st.F, 150 * u, 620)
  // it cleans up after itself
  const w0 = A.x; await run(1100, (k, t) => { A.y = st.F - (st.F - ky - S * 0.4) * Math.sin(Math.min(1, t * 2.2) * Math.PI * 0.5); A.x = w0 + Math.sin(t * 24) * 60 * u; A.rot = Math.sin(t * 24) * 14; crack.style.opacity = 1 - k; crack.at(kx, ky, 0, 1) }); st.puff(kx, ky, 7, 60); A.joy = true; A.rot = 0
}

/** all of them (the menu's words are in buddy-lines.js) */
export const TRICKS = { hat, juggle, cannon, shapes, gravity, skate, write, giant }
