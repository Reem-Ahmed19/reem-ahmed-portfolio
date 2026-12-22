// ─────────────────────────────────────────────────────────────
//  AR business card section (home + contact, just above the footer)
//  Visitors scan the QR on the screen, keep pointing at the same card,
//  and it comes alive on their phone (ar.reemahmed47.com).
//  Loaded by one line in index.html, so it survives every new build.
// ─────────────────────────────────────────────────────────────
const AR = 'https://ar.reemahmed47.com'
const PAGES = { '/': '06', '/contact': '' } // page: number shown before the label
const TEXT = {
  label: 'AR business card',
  title: ['My card', 'is alive'],
  steps: ['Scan the QR with your phone.', 'Allow the camera.', 'Keep pointing at this card and watch it wake up.'],
  phone: 'Printed card in your hand? Scan its QR. On your phone right now? Wake it up here in 3D.',
  button: 'See it in 3D',
  script: 'scan me',
}
const MARK = 'M75.209 45.0423C69.4462 45.0825 63.3279 45.0938 57.2779 45.076C50.6228 45.0565 45.1854 50.416 45.1589 57.0711L45 96.9295L69.1577 96.8747C72.4692 96.8595 82.2972 96.1432 84.5215 98.25C85.6 99.2848 86.2165 100.71 86.2312 102.205C86.2692 105.299 81.5 110 76.5 113L67.4314 117.462C53.6986 124.22 45 138.195 45 153.5C45 153.5 45.0022 175.082 45 185.05H65.2485C68.1419 185.011 72.0754 185.003 75.4497 185.001C77.2551 185 78.9902 184.302 80.2934 183.053L90.153 173.601L112.979 150.727C114.82 148.881 121.423 141.974 123.027 140.856C123.987 140.18 125.163 139.884 126.329 140.024C127.485 140.172 128.52 140.812 129.171 141.779C130.72 144.036 130.202 155.452 130.201 158.836L130.236 185.06L136.71 185.033L182 185L181.907 168.983C181.902 163.873 182.244 157.143 180.942 152.359C179.744 148.083 177.444 144.196 174.277 141.086C167.549 134.367 159.628 133.357 150.588 133.638C147.471 133.735 140.29 134.303 137.939 132.314C133.628 128.668 139.768 123.913 142.368 121.317L162.117 101.618C173.092 90.6795 185.822 81.4517 180.879 63.6592C177.922 53.0167 168.047 45.4745 157.007 45.1415C146.934 44.994 136.817 45.114 126.734 45.0995L75.209 45.0423Z'

const css = `
.arc[hidden] { display: none; }
.arc { position: relative; }
.arc .sec-head { margin-bottom: 0; }
.arc-grid { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 8fr); gap: clamp(36px, 6vw, 96px); align-items: center; }
.arc-steps { list-style: none; counter-reset: s; margin: clamp(22px, 3vw, 38px) 0; display: grid; gap: 14px; max-width: 24em; }
.arc-steps li { counter-increment: s; display: grid; grid-template-columns: 2.1em 1fr; align-items: baseline; font-size: clamp(16px, 1.35vw, 19px); line-height: 1.45; color: var(--silver); }
.arc-steps li::before { content: counter(s); font-family: var(--display); color: var(--pink); font-size: 1.25em; }
.arc-note { display: none; color: var(--silver); font-size: 16px; line-height: 1.5; margin: 22px 0 26px; max-width: 24em; }
.arc-stage { position: relative; perspective: 1400px; padding: 64px 0 66px; }
.arc-card { position: relative; aspect-ratio: 7 / 4; border-radius: 14px; transform-style: preserve-3d; will-change: transform; }
.arc-card img { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: 14px; box-shadow: 0 0 0 1px rgba(255,152,162,.35), 0 40px 90px rgba(0,0,0,.65); }
.arc-ring { position: absolute; left: 14.4%; top: 79.5%; width: 17.8%; aspect-ratio: 1; margin: -8.9% 0 0 -8.9%; border-radius: 12%; border: 2px solid var(--pink); opacity: 0; animation: arc-ring 3.6s infinite cubic-bezier(.2,.6,.3,1); transform: translateZ(1px); pointer-events: none; }
.arc-ring:nth-of-type(2) { animation-delay: 1.2s; } .arc-ring:nth-of-type(3) { animation-delay: 2.4s; }
@keyframes arc-ring { 0% { transform: translateZ(1px) scale(1); opacity: .9; } 100% { transform: translateZ(1px) scale(1.42); opacity: 0; } }
.arc-pal { position: absolute; left: 0; bottom: 100%; width: clamp(40px, 11%, 74px); aspect-ratio: 145 / 148; margin-bottom: -2px; pointer-events: none; will-change: transform; }
.arc-pal svg { display: block; width: 100%; height: 100%; overflow: visible; }
.arc-clip { position: absolute; left: 0; right: 0; bottom: 100%; height: 190px; overflow: hidden; pointer-events: none; }
.arc-clip .arc-pal { bottom: 0; }
.arc-script { position: absolute; left: 25%; bottom: -64px; font-family: var(--script); font-size: clamp(38px, 4vw, 60px); line-height: 1; color: var(--pink); transform: rotate(-5deg); white-space: nowrap; pointer-events: none; }
.arc-script svg { position: absolute; right: calc(100% + 6px); top: -22px; width: 46px; height: 52px; }
.arc-script path { stroke-dasharray: 1; animation: arc-draw 3.6s infinite; }
@keyframes arc-draw { 0% { stroke-dashoffset: 1; } 30%, 90% { stroke-dashoffset: 0; opacity: 1; } 100% { opacity: 0; } }
.arc .btn { display: inline-block; text-align: center; }
@media (max-width: 860px) { .arc-grid { grid-template-columns: 1fr; gap: 34px; } .arc-stage { order: -1; } }
@media (pointer: coarse) and (max-width: 860px) { .arc-steps, .arc-script, .arc-ring { display: none; } .arc-note { display: block; } .arc-stage { padding-bottom: 6px; } }
@media (prefers-reduced-motion: reduce) { .arc-ring { animation: none !important; } }
`
const face = `<svg viewBox="41 41 145 148" aria-hidden="true"><path fill="#ff98a2" d="${MARK}"/><g data-eyes fill="#0b0a0a"><ellipse cx="98" cy="70" rx="7.5" ry="11.5"/><ellipse cx="134" cy="70" rx="7.5" ry="11.5"/><circle cx="101" cy="66" r="3" fill="#fff"/><circle cx="137" cy="66" r="3" fill="#fff"/></g></svg>`

const el = document.createElement('section')
el.className = 'arc section'
el.setAttribute('aria-label', TEXT.label)
el.innerHTML = `<style>${css}</style>
<div class="sec-head"><div class="sec-head-top"><p class="mono"><span class="pink" data-n></span> ${TEXT.label}</p></div></div>
<div class="arc-grid">
  <div>
    <h2 class="sec-title">${TEXT.title[0]}<br><span class="pink">${TEXT.title[1]}</span></h2>
    <ol class="arc-steps">${TEXT.steps.map((s) => `<li>${s}</li>`).join('')}</ol>
    <p class="arc-note">${TEXT.phone}</p>
    <a class="btn btn-pink" href="${AR}/?view" target="_blank" rel="noopener">${TEXT.button}</a>
  </div>
  <div class="arc-stage"><div class="arc-card">
    <div class="arc-clip"><div class="arc-pal">${face}</div></div>
    <img src="${AR}/img/card.jpg?v=2" width="1400" height="800" loading="lazy" alt="Reem Ahmed's business card with a QR code that opens the AR experience">
    <i class="arc-ring"></i><i class="arc-ring"></i><i class="arc-ring"></i>
    <span class="arc-script" aria-hidden="true"><svg viewBox="0 0 46 52" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M44 44C24 48 9 34 10 6M3 15 10 5l9 8"/></svg>${TEXT.script}</span>
  </div></div>
</div>`
const $ = (s) => el.querySelector(s)
const card = $('.arc-card'), pal = $('.arc-pal'), palSvg = $('.arc-pal svg'), eyes = $('[data-eyes]')

/* ── show it on the right pages, and keep it there while React changes pages ── */
const place = () => {
  const footer = document.querySelector('#root > footer')
  if (footer && footer.previousElementSibling !== el) footer.before(el)
  const path = location.pathname.replace(/\/+$/, '') || '/'
  el.hidden = !(path in PAGES)
  $('[data-n]').textContent = PAGES[path] || ''
}
new MutationObserver(place).observe(document.getElementById('root'), { childList: true })
for (const k of ['pushState', 'replaceState']) { const f = history[k]; history[k] = function (...a) { const r = f.apply(this, a); setTimeout(place, 0); return r } }
addEventListener('popstate', () => setTimeout(place, 0))
place()

/* ── motion ── */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
let mx = 0, my = 0, rx = 0, ry = 0, enter = 0, seen = false, on = false, last = 0, t = 0
const p = { x: 0.62, from: 0.62, to: 0.62, y: -1, sq: 1, sv: 0, air: 0, dur: 0, next: 0.5, state: 'hidden', blink: 2, dir: 1, lx: 0, ly: 0 }
addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY }, { passive: true })
card.addEventListener('pointerdown', () => { if (p.state === 'sit') { p.next = 0; p.big = 1 } })

function step(now) {
  if (!on) return
  const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt
  const r = card.parentElement.getBoundingClientRect(), k = 1 - Math.exp(-6 * dt)
  enter += ((seen ? 1 : 0) - enter) * (1 - Math.exp(-3.2 * dt))
  const nx = clamp((mx - r.left - r.width / 2) / innerWidth, -0.5, 0.5), ny = clamp((my - r.top - r.height / 2) / innerHeight, -0.5, 0.5)
  rx += (-ny * 9 - rx) * k; ry += (nx * 13 - ry) * k
  card.style.transform = `translateY(${(Math.sin(t * 1.1) * 5 + (1 - enter) * 70).toFixed(2)}px) rotateX(${(rx + (1 - enter) * 58).toFixed(2)}deg) rotateY(${(ry + Math.sin(t * 0.7) * 1.6).toFixed(2)}deg)`
  card.style.opacity = clamp(enter * 1.6, 0, 1).toFixed(3)
  // the little logo: pops up from behind the card, hops along its edge, ducks away again
  const w = card.offsetWidth, s = pal.offsetWidth; p.next -= dt
  let lift = 0, rot = 0
  if (p.state === 'hidden') { p.y += (-1.15 - p.y) * k; if (p.next < 0 && enter > 0.8) { p.state = 'rise'; p.x = 0.08 + Math.random() * 0.76; p.next = 0.9; p.sv = 5 } }
  else if (p.state === 'rise') { p.y += (-0.45 - p.y) * (1 - Math.exp(-9 * dt)); if (p.next < 0) { p.state = 'sit'; p.next = 0.7; p.hops = 2 + Math.floor(Math.random() * 3); p.sv = 7 } }
  else if (p.state === 'sit') {
    p.y += (0 - p.y) * (1 - Math.exp(-12 * dt)); if (p.next < 0.14 && p.next > 0) p.sv -= 340 * dt
    if (p.next < 0) {
      if (p.hops-- <= 0 && !p.big) { p.state = 'hidden'; p.next = 1.4 + Math.random() * 1.6 }
      else { p.state = 'air'; p.air = 0; p.from = p.x; p.to = clamp(p.x + (Math.random() < 0.5 ? -1 : 1) * (0.14 + Math.random() * 0.12), 0.03, 0.88); if (Math.abs(p.to - p.x) < 0.08) p.to = p.x > 0.5 ? p.x - 0.2 : p.x + 0.2; p.dir = Math.sign(p.to - p.x); p.dur = p.big ? 0.75 : 0.48; p.flip = p.big ? 1 : 0; p.big = 0; p.sv = 7 }
    }
  } else if (p.state === 'air') {
    p.air += dt; const a = Math.min(1, p.air / p.dur); p.x = p.from + (p.to - p.from) * a; lift = 4 * (p.flip ? 1.15 : 0.62) * a * (1 - a); rot = p.dir * 12 * Math.sin(a * Math.PI) + p.flip * p.dir * 360 * a * a * (3 - 2 * a)
    if (a === 1) { p.state = 'sit'; p.next = 0.5 + Math.random() * 1.2; p.sv = -9 }
  }
  p.sv += ((1 - p.sq) * 300 - p.sv * 13) * dt; p.sq = clamp(p.sq + p.sv * dt, 0.74, 1.24)
  pal.style.transform = `translate(${(p.x * w).toFixed(1)}px, ${(-(p.y + lift) * s).toFixed(1)}px)`
  palSvg.style.transform = `rotate(${rot.toFixed(1)}deg) scale(${(1 / Math.sqrt(p.sq)).toFixed(3)}, ${p.sq.toFixed(3)})`; palSvg.style.transformOrigin = p.state === 'air' ? '50% 55%' : '50% 98%'
  p.blink -= dt; if (p.blink < 0) p.blink = 1.6 + Math.random() * 3
  const q = pal.getBoundingClientRect(); p.lx += (clamp((mx - q.left - q.width / 2) * 0.05, -11, 11) - p.lx) * k; p.ly += (clamp((my - q.top) * 0.04, -8, 9) - p.ly) * k
  eyes.style.transform = `translate(${p.lx.toFixed(1)}px, ${(p.ly + 70).toFixed(1)}px) scaleY(${p.blink < 0.12 ? 0.12 : 1}) translateY(-70px)`
  requestAnimationFrame(step)
}
if (calm) { pal.style.transform = 'translateX(420%)' } else {
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !on) { on = true; last = performance.now(); requestAnimationFrame(step) } else if (!e.isIntersecting) on = false }, { rootMargin: '80px' }).observe(el)
  new IntersectionObserver(([e]) => { if (e.isIntersecting) seen = true }, { threshold: 0.3 }).observe($('.arc-stage'))
}
