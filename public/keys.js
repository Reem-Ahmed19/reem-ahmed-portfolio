// The little logo that lives on the keys, the same one as on the AR business card.
// It sits on the main button, hops to the one you point at, and jumps when you press it.
const HOSTS = '.btn, .vr-btn, .menu-btn', MAIN = '.btn-pink, .vr-btn.is-pink', W = 36, H = W + 1
const MARK = 'M75.209 45.0423C69.4462 45.0825 63.3279 45.0938 57.2779 45.076C50.6228 45.0565 45.1854 50.416 45.1589 57.0711L45 96.9295L69.1577 96.8747C72.4692 96.8595 82.2972 96.1432 84.5215 98.25C85.6 99.2848 86.2165 100.71 86.2312 102.205C86.2692 105.299 81.5 110 76.5 113L67.4314 117.462C53.6986 124.22 45 138.195 45 153.5C45 153.5 45.0022 175.082 45 185.05H65.2485C68.1419 185.011 72.0754 185.003 75.4497 185.001C77.2551 185 78.9902 184.302 80.2934 183.053L90.153 173.601L112.979 150.727C114.82 148.881 121.423 141.974 123.027 140.856C123.987 140.18 125.163 139.884 126.329 140.024C127.485 140.172 128.52 140.812 129.171 141.779C130.72 144.036 130.202 155.452 130.201 158.836L130.236 185.06L136.71 185.033L182 185L181.907 168.983C181.902 163.873 182.244 157.143 180.942 152.359C179.744 148.083 177.444 144.196 174.277 141.086C167.549 134.367 159.628 133.357 150.588 133.638C147.471 133.735 140.29 134.303 137.939 132.314C133.628 128.668 139.768 123.913 142.368 121.317L162.117 101.618C173.092 90.6795 185.822 81.4517 180.879 63.6592C177.922 53.0167 168.047 45.4745 157.007 45.1415C146.934 44.994 136.817 45.114 126.734 45.0995L75.209 45.0423Z'
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (x, a, b) => Math.min(b, Math.max(a, x))

const pet = document.createElement('i')
pet.className = 'key-pet'
pet.setAttribute('aria-hidden', 'true')
pet.innerHTML = `<svg viewBox="41 41 145 148"><path fill="#ff98a2" stroke="#0b0a0a" stroke-width="8" paint-order="stroke" d="${MARK}"/><g class="e" fill="#0b0a0a"><ellipse cx="98" cy="70" rx="7.5" ry="11.5"/><ellipse cx="134" cy="70" rx="7.5" ry="11.5"/><circle cx="101" cy="66" r="3" fill="#fff"/><circle cx="137" cy="66" r="3" fill="#fff"/></g><g class="j" fill="none" stroke="#0b0a0a" stroke-width="6" stroke-linecap="round" style="display:none"><path d="M89 75q9-15 18 0M125 75q9-15 18 0"/></g></svg>`
const svg = pet.firstChild, eyes = pet.querySelector('.e'), joy = pet.querySelector('.j')
pet.style.display = 'none'
document.body.append(pet)

// (with no MAIN, it only visits while you point at a button)
let left = 0, host = null, wanted = null, from = null, air = 0, high = 26, flip = 0, size = 0, sq = 1, sv = 0, happy = 0, blink = 2, mouse = { x: 0, y: 0 }, last = 0, look = [0, 0], x = 0, y = 0, dir = 1

// can people see and press this button right now?
const usable = (el) => {
  if (!el?.isConnected || el.disabled || el.closest('.arc')) return false // (the AR card section has its own logo)
  const r = el.getBoundingClientRect()
  if (r.width < 40 || r.top < H || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth) return false
  if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false
  for (let e = el; e && e !== document.body; e = e.parentElement) if (+getComputedStyle(e).opacity < 0.6) return false
  const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
  return !!top && (el.contains(top) || top === document.documentElement || top === document.body)
}
const seat = (el) => { const r = el.getBoundingClientRect(); return [r.left + Math.min(r.width / 2, r.width - 24), r.top + 2] }
function go(el, h = 26, f = 0) {
  from = host && size > 0.5 ? [x, y] : null
  if (el !== host) size = from ? size : 0
  host = el; high = h; flip = f; air = from ? 1e-4 : 0; sv += 6
}
function choose() {
  if (wanted && usable(wanted)) { if (wanted !== host) go(wanted, 34, Math.random() < 0.25 ? 1 : 0); return }
  if (host && usable(host) && (MAIN || performance.now() - left < 1500)) return
  const next = (MAIN && [...document.querySelectorAll(MAIN)].find(usable)) || null
  if (next !== host) { host = next; size = 0; air = 0 }
}
function confetti(el) {
  if (calm) return
  const r = el.getBoundingClientRect()
  for (let n = 0; n < 9; n++) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    e.setAttribute('viewBox', '41 41 145 148'); e.setAttribute('class', 'key-bit'); e.innerHTML = `<path d="${MARK}"/>`
    e.style.cssText = `left:${r.left + r.width / 2 - 7}px;top:${r.top - 4}px;color:${['#ff98a2', '#fff', '#8a3f4a'][n % 3]}`
    document.body.append(e)
    const dx = (Math.random() - 0.5) * 170, dy = -40 - Math.random() * 80, t = Math.random() * 720 - 360
    e.animate([{ transform: 'scale(.2)', opacity: 1 }, { transform: `translate(${dx * 0.7}px,${dy}px) rotate(${t * 0.6}deg)`, opacity: 1, offset: 0.45 }, { transform: `translate(${dx}px,${dy + 140}px) rotate(${t}deg) scale(.7)`, opacity: 0 }], { duration: 800 + Math.random() * 300, easing: 'cubic-bezier(.1,.7,.4,1)' }).onfinish = () => e.remove()
  }
}
addEventListener('pointermove', (e) => { mouse = { x: e.clientX, y: e.clientY } }, { passive: true })
addEventListener('pointerover', (e) => { wanted = e.target.closest?.(HOSTS) || null; if (wanted) choose(); else if (host) left = performance.now() }, { passive: true })
addEventListener('pointerdown', (e) => {
  const b = e.target.closest?.(HOSTS)
  if (!b || b.disabled) return
  confetti(b); happy = 1.6; left = performance.now()
  if (host === b && size > 0.5 && !calm) go(b, 62, dir)
}, { passive: true })
setInterval(choose, 400)

function frame(now) {
  requestAnimationFrame(frame)
  const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now
  if (!host || !host.isConnected) { pet.style.display = 'none'; return }
  const [tx, ty] = seat(host), k0 = air
  if (air) {
    air = Math.min(1, air + dt / (0.42 + high * 0.003))
    const k = air
    x = from[0] + (tx - from[0]) * k; y = from[1] + (ty - from[1]) * k - 4 * high * k * (1 - k); dir = Math.sign(tx - from[0]) || dir
    if (k === 1) { air = 0; sv = -10 }
  } else { x = tx; y = ty }
  size += (1 - size) * Math.min(1, dt * 11)
  sv += ((1 - sq) * 330 - sv * 14) * dt; sq = clamp(sq + sv * dt, 0.72, 1.25)
  const s = calm ? 1 : sq + Math.sin(now / 320) * 0.02, lean = air ? 0 : Math.sin(now / 600) * 3
  pet.style.display = ''
  pet.style.transform = `translate(${(x - W / 2).toFixed(1)}px,${(y - H).toFixed(1)}px)`
  svg.style.transformOrigin = air ? '50% 55%' : '50% 100%'
  svg.style.transform = `rotate(${(calm ? 0 : flip * 360 * k0 * (air ? 1 : 0) + lean).toFixed(1)}deg) scale(${(size / Math.sqrt(s)).toFixed(3)},${(size * s).toFixed(3)})`
  happy -= dt; blink -= dt; if (blink < 0) blink = 1.5 + Math.random() * 3
  look[0] += (clamp((mouse.x - x) * 0.05, -11, 11) - look[0]) * Math.min(1, dt * 10); look[1] += (clamp((mouse.y - y) * 0.03, -9, 7) - look[1]) * Math.min(1, dt * 10)
  joy.style.display = happy > 0 ? '' : 'none'; eyes.style.display = happy > 0 ? 'none' : ''
  const m = `translate(${look[0].toFixed(1)}px,${look[1].toFixed(1)}px)`; joy.style.transform = m
  eyes.style.transform = `${m} translateY(70px) scaleY(${blink < 0.12 ? 0.12 : 1}) translateY(-70px)`
}
requestAnimationFrame(frame)
