/*
  The character: Reem's logo, helping out in the dashboard.
  It walks around, sits on things, talks (words are in buddy-lines.js), reacts to what people do,
  can be clicked, picked up and thrown. It knows about messages, saving and deleting.
*/
// (asked for again every hour, so edited words show up on their own)
const { LINES } = await import(`./buddy-lines.js?${Math.floor(Date.now() / 3.6e6)}`)

const MARK = 'M75.209 45.0423C69.4462 45.0825 63.3279 45.0938 57.2779 45.076C50.6228 45.0565 45.1854 50.416 45.1589 57.0711L45 96.9295L69.1577 96.8747C72.4692 96.8595 82.2972 96.1432 84.5215 98.25C85.6 99.2848 86.2165 100.71 86.2312 102.205C86.2692 105.299 81.5 110 76.5 113L67.4314 117.462C53.6986 124.22 45 138.195 45 153.5C45 153.5 45.0022 175.082 45 185.05H65.2485C68.1419 185.011 72.0754 185.003 75.4497 185.001C77.2551 185 78.9902 184.302 80.2934 183.053L90.153 173.601L112.979 150.727C114.82 148.881 121.423 141.974 123.027 140.856C123.987 140.18 125.163 139.884 126.329 140.024C127.485 140.172 128.52 140.812 129.171 141.779C130.72 144.036 130.202 155.452 130.201 158.836L130.236 185.06L136.71 185.033L182 185L181.907 168.983C181.902 163.873 182.244 157.143 180.942 152.359C179.744 148.083 177.444 144.196 174.277 141.086C167.549 134.367 159.628 133.357 150.588 133.638C147.471 133.735 140.29 134.303 137.939 132.314C133.628 128.668 139.768 123.913 142.368 121.317L162.117 101.618C173.092 90.6795 185.822 81.4517 180.879 63.6592C177.922 53.0167 168.047 45.4745 157.007 45.1415C146.934 44.994 136.817 45.114 126.734 45.0995L75.209 45.0423Z'
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), pick = (a) => a[Math.floor(Math.random() * a.length)], wait = (ms) => new Promise((r) => setTimeout(r, ms))
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)]
const keep = { get: (k) => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch {} } }
const page = () => location.pathname.replace(/\/+$/, '') || '/'

/* ── what it wears ── drawn in the logo's own coordinates (head: x 45-182, top y 45, eyes at 98 and 134, 70) */
const O = 'stroke="#0b0a0a" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"', CREAM = '#f6efee', ROSE = '#a94f5b', DARK = '#2a2224'
const WEAR = {
  headphones: `<path d="M50 70C46 4 180 4 178 70" fill="none" stroke="#0b0a0a" stroke-width="19" stroke-linecap="round"/><path d="M50 70C46 4 180 4 178 70" fill="none" stroke="${CREAM}" stroke-width="7" stroke-linecap="round"/><rect x="36" y="56" width="24" height="42" rx="11" fill="${ROSE}" ${O}/><rect x="168" y="56" width="24" height="42" rx="11" fill="${ROSE}" ${O}/>`,
  cap: `<path d="M74 34v18q39 18 78 0V34z" fill="${DARK}" ${O}/><path d="M113-4 190 26 113 54 36 26z" fill="${DARK}" ${O}/><path d="M113 25 172 34v30" fill="none" stroke="#ff98a2" stroke-width="6" stroke-linecap="round"/><circle cx="172" cy="68" r="8" fill="#ff98a2" ${O}/>`,
  hat: `<path d="M58 46C58-10 168-10 168 46z" fill="${CREAM}" ${O}/><path d="M100 4h26v40h-26z" fill="#fff" ${O}/><rect x="42" y="38" width="142" height="15" rx="7" fill="${CREAM}" ${O}/>`,
  glasses: `<g fill="rgba(255,255,255,.35)" ${O}><circle cx="95" cy="71" r="19"/><circle cx="138" cy="71" r="19"/></g><path d="M114 68h5M76 66 52 60M157 66l22-6" fill="none" ${O}/>`,
  post: `<path d="M64 42C56 6 170 6 162 42z" fill="${ROSE}" ${O}/><path d="M56 42h114l14 14H60z" fill="${DARK}" ${O}/><rect x="98" y="15" width="30" height="20" rx="3" fill="${CREAM}" ${O}/><path d="m99 17 14 10 14-10" fill="none" stroke="#0b0a0a" stroke-width="4"/>`,
  paper: `<path d="M44 48 113-8l69 56z" fill="${CREAM}" ${O}/><path d="M113-8 92 48M113-8l21 56" fill="none" stroke="#a8989a" stroke-width="4"/>`,
  flag: `<path d="M150 46V-26" stroke="#0b0a0a" stroke-width="16" stroke-linecap="round"/><path d="M150 44V-24" stroke="#a8989a" stroke-width="6" stroke-linecap="round"/><path d="M150-28 98-12l52 18z" fill="${CREAM}" ${O}/>`,
  beret: `<path d="M44 40C30-4 150-22 178 22c6 14-8 24-26 24H62c-10 0-16-2-18-6z" fill="${ROSE}" ${O}/><path d="M112-4 118-18" ${O}/>`,
  key: `<rect x="80" y="0" width="66" height="56" rx="13" fill="#a8989a" ${O}/><rect x="80" y="-10" width="66" height="54" rx="13" fill="${CREAM}" ${O}/><path d="m101 28 12-24 12 24M105 20h16" fill="none" stroke="#0b0a0a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
  lens: `<circle cx="138" cy="70" r="25" fill="rgba(246,239,238,.45)" ${O}/><path d="m156 89 24 26" stroke="#0b0a0a" stroke-width="17" stroke-linecap="round"/><path d="m157 90 22 24" stroke="${ROSE}" stroke-width="7" stroke-linecap="round"/><ellipse cx="136" cy="70" rx="11" ry="16" fill="#0b0a0a"/><circle cx="140" cy="64" r="4.5" fill="#fff"/>`,
  tag: `<g transform="rotate(-9 86 158)"><rect x="50" y="136" width="70" height="42" rx="7" fill="${CREAM}" ${O}/><path d="M53 139h64v10H53z" fill="${ROSE}"/><path d="M70 156v15M84 156v15M70 163h14M98 162v9" fill="none" stroke="#0b0a0a" stroke-width="6" stroke-linecap="round"/><circle cx="98" cy="155" r="3" fill="#0b0a0a"/></g>`,
  visor: `<rect x="62" y="48" width="108" height="46" rx="17" fill="${DARK}" ${O}/><rect x="72" y="58" width="88" height="7" rx="3.5" fill="#ff98a2"/>`,
}
const CLOSET = [['/', 'headphones'], ['/messages', 'post'], ['/t/projects', 'lens'], ['/t/categories', 'paper'], ['/t/services', 'tag'], ['/t/skills', 'key'], ['/t/experience', 'flag'], ['/t/education', 'cap'], ['/t/process_steps', 'hat'], ['/profile', 'glasses'], ['/vr', 'visor'], ['/t/pages', 'beret']]
const forPage = (list, p) => (list.find(([k]) => k === p) || list.find(([k]) => k.endsWith('/*') && p.startsWith(k.slice(0, -1))) || [])[1]

/* ── its body ── */
const style = document.createElement('style')
style.textContent = `
.bd{position:fixed;left:0;top:0;z-index:9000;width:var(--bd);height:var(--bd);cursor:grab;touch-action:none;will-change:transform;border:0;background:none;padding:0;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}
.bd:active{cursor:grabbing}.bd:focus-visible{outline:3px solid #ff98a2;outline-offset:6px;border-radius:12px}
.bd svg{width:100%;height:100%;display:block;overflow:visible;pointer-events:none}
.bd-z{position:absolute;right:-6px;top:-8px;font:600 15px Poppins,sans-serif;color:#ff98a2;animation:bd-z 2.4s infinite linear;opacity:0}.bd-z+.bd-z{animation-delay:.8s}.bd-z+.bd-z+.bd-z{animation-delay:1.6s}
@keyframes bd-z{0%{opacity:0;transform:none}20%{opacity:1}100%{opacity:0;transform:translate(16px,-34px) scale(1.5)}}
.bd-say{position:fixed;left:0;top:0;z-index:9001;max-width:min(268px,calc(100vw - 28px));padding:12px 16px 13px;border-radius:18px;background:#f6efee;color:#0b0a0a;font:600 14.5px/1.36 Poppins,system-ui,sans-serif;letter-spacing:0;box-shadow:0 6px 0 #a8989a,0 0 0 3px #0b0a0a,0 6px 0 3px #0b0a0a;pointer-events:none;transform-origin:var(--tx,50%) calc(100% + 14px);scale:0;opacity:0;transition:scale .28s cubic-bezier(.3,1.7,.5,1),opacity .12s}
.bd-say.on{scale:1;opacity:1}.bd-say.menu{pointer-events:auto;max-width:min(316px,calc(100vw - 28px))}
.bd-say:after{content:"";position:absolute;left:calc(var(--tx,50%) - 9px);bottom:-20px;width:18px;height:17px;background:linear-gradient(#a8989a 6px,#f6efee 6px);background:#a8989a;clip-path:polygon(0 0,100% 0,50% 100%);filter:none}
.bd-say.below{transform-origin:var(--tx,50%) -14px}.bd-say.below:after{bottom:auto;top:-14px;background:#f6efee;clip-path:polygon(50% 0,100% 100%,0 100%)}
.bd-say span{display:inline-block;opacity:0;transform:translateY(7px) scale(.8);animation:bd-w .22s cubic-bezier(.3,1.7,.5,1) forwards;white-space:pre}
@keyframes bd-w{to{opacity:1;transform:none}}
.bd-opts{display:flex;flex-wrap:wrap;gap:9px 8px;margin-top:12px}
.bd-opts button{--d:4px;font:600 13px/1.15 Poppins,system-ui,sans-serif;color:#0b0a0a;background:#ff98a2;border:0;border-radius:11px;padding:8px 12px 9px;margin-bottom:5px;cursor:pointer;box-shadow:inset 0 1.5px 0 #ffc3c9,0 var(--d) 0 #a94f5b,0 0 0 2px #0b0a0a,0 var(--d) 0 2px #0b0a0a;transition:transform .12s,box-shadow .12s}
.bd-opts button.k{background:#2a2224;color:#ff98a2;box-shadow:inset 0 1.5px 0 #5b484f,0 var(--d) 0 #6b3740,0 0 0 2px #0b0a0a,0 var(--d) 0 2px #0b0a0a}
.bd-opts button:active{--d:1px;transform:translateY(3px)}.bd-opts button:focus-visible{outline:3px solid #a94f5b;outline-offset:7px}
@media(max-width:640px){.bd-say{font-size:13.5px;max-width:228px;padding:10px 13px 11px}}
@media print{.bd,.bd-say{display:none!important}}`
document.head.append(style)

const body = document.createElement('button')
body.className = 'bd'; body.type = 'button'; body.setAttribute('aria-label', "Talk to Reem's logo"); body.dataset.cursor = 'Talk'
body.innerHTML = `<svg viewBox="41 41 145 148"><g class="all"><path fill="#ff98a2" stroke="#0b0a0a" stroke-width="9" paint-order="stroke" stroke-linejoin="round" d="${MARK}"/><g class="e" fill="#0b0a0a"><ellipse cx="98" cy="70" rx="7.5" ry="11.5"/><ellipse cx="134" cy="70" rx="7.5" ry="11.5"/><circle cx="101" cy="66" r="3" fill="#fff"/><circle cx="137" cy="66" r="3" fill="#fff"/></g><g class="j" fill="none" stroke="#0b0a0a" stroke-width="6" stroke-linecap="round"><path d="M89 75q9-15 18 0M125 75q9-15 18 0"/></g><g class="s" fill="none" stroke="#0b0a0a" stroke-width="6" stroke-linecap="round"><path d="M89 70q9 9 18 0M125 70q9 9 18 0"/></g><g class="w"></g></g></svg>`
const svg = $('svg', body), eyes = $('.e', body), joy = $('.j', body), shut = $('.s', body), wear = $('.w', body)
const say = document.createElement('div'); say.className = 'bd-say'
body.style.display = 'none'
document.body.append(say, body)

/* ── where it is ── x, y = its feet, on the screen */
let S = 56, x = 0, y = -80, vx = 0, vy = 0, face = 1, rot = 0, sq = 1, sv = 0, spin = 0, big = 1
let mode = 'out' // out | sit | walk | jump | fall | drag
let host = null, hx = 0.5 // the thing it sits on (null = the floor) and where on it
let jump = null, walkTo = 0, goal = 0, happy = 0, blink = 2, asleep = false, mouse = { x: 0, y: 0, t: 0 }, look = [0, 0], covered = 0
let here = page(), lastMove = performance.now(), lastScroll = 0, nextIdea = 0, hold = 0
// the floor is the bottom of the screen, or the top of a row of buttons that is fixed down there
let shelf = null, shelfT = 0
const floor = () => {
  const now = performance.now(), v = window.visualViewport, end = (v ? v.offsetTop + v.height : innerHeight) - 5
  if (now > shelfT) { shelfT = now + 400; shelf = $$('.drawer-foot').find((e) => visible(e) && e.getBoundingClientRect().bottom > innerHeight * 0.8 && small()) || null }
  return shelf ? Math.min(end, Math.max(S * 2, shelf.getBoundingClientRect().top - 2)) : end
}
const small = () => innerWidth < 640
const measure = () => { S = small() ? 46 : 56; document.documentElement.style.setProperty('--bd', S + 'px') }
measure(); addEventListener('resize', measure)

const seat = () => { if (!host) return [x, floor()]; const r = host.getBoundingClientRect(); return [r.left + r.width * hx, r.top + 1] }
const SEATS = '.stat, .card, .modal, .side-brand, .toolbar, .btn'
const visible = (el) => !el.checkVisibility || el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
/** nothing to read or press where it would sit */
function clear(px, py) {
  if (px < S * 0.6 || px > innerWidth - S * 0.6 || py < S + 74 || py > floor() - 4) return false
  for (const [dx, dy] of [[-0.35, 0.3], [0.35, 0.3], [0, 0.6], [-0.35, 0.95], [0.35, 0.95]]) {
    const el = document.elementsFromPoint(px + dx * S, py - dy * S).find((e) => e !== body && !say.contains(e))
    if (el?.closest('a, button, input, textarea, select, p, h1, h2, h3, h4, li, label, small, strong, header, .arc, .mono, .split, .pj-chips')) return false
  }
  return true
}
function places() {
  const out = []
  for (const el of $$(SEATS)) {
    if (el === host || el.closest('.arc, .marquee, .x-drift') || out.length > 14) continue
    const r = el.getBoundingClientRect()
    if (r.width < 64 || r.top < S + 74 || r.top > floor() - 20 || r.right < 40 || r.left > innerWidth - 40 || !visible(el)) continue
    for (const f of [0.82, 0.18, 0.5]) if (clear(r.left + r.width * f, r.top)) { out.push([el, f]); break }
  }
  return out
}
function hop(el, f = 0.5, h = 0) {
  asleep = false; host = el; hx = f
  const [tx, ty] = seat(), d = Math.hypot(tx - x, ty - y)
  if (calm) { mode = 'sit'; return }
  jump = { x0: x, y0: y, t: 0, dur: clamp(0.34 + d / 1500, 0.4, 0.95), h: h || clamp(d * 0.22, 40, 170) + Math.max(0, y - ty) * 0.12, flip: d > 420 && Math.random() < 0.5 ? 1 : 0 }
  face = Math.sign(tx - x) || face; sv -= 7; mode = 'jump'
}
function walk(to) { host = null; asleep = false; walkTo = clamp(to, S * 0.72, innerWidth - S * 0.72); if (calm) { x = walkTo; return } mode = 'walk' }
function fall() { host = null; mode = 'fall'; if (Math.abs(vx) < 1) vx = (Math.random() - 0.5) * 60 }

/* ── talking ── */
const told = new Set(); let talking = 0, talkEnd = 0, quiet = keep.get('buddy-quiet') === '1', timer = 0, onPick = null
const fresh = (list) => { const l = (Array.isArray(list) ? list : [list]).filter((t) => t && !told.has(t)); return l.length ? pick(l) : null }
const typing = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '')
/** how: 2 = answer to the person (always), 1 = reaction, 0 = just chatting */
function speak(text, how = 0, options) {
  if (!text || mode === 'out' || (quiet && how < 2)) return false
  const now = performance.now()
  if (say.classList.contains('menu') && how < 2 && (how === 0 || now < menuAt + 2500)) return false
  if (how === 0 && (now < talkEnd + 20000 || typing() || document.hidden)) return false
  if (how === 1 && now < talkEnd + 900 && talking > 1) return false
  told.add(text); asleep = false; talking = how; clearTimeout(timer)
  say.textContent = ''; let i = 0
  for (const w of text.split(' ')) { const s = document.createElement('span'); s.textContent = w + ' '; s.style.animationDelay = `${calm ? 0 : i++ * 48}ms`; say.append(s, document.createElement('wbr')) }
  say.classList.toggle('menu', !!options)
  if (options) {
    menuAt = now; menuY = scrollY
    const box = document.createElement('div'); box.className = 'bd-opts'
    options.forEach(([label, fn, dark]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; if (dark) b.className = 'k'; b.onclick = (e) => { e.stopPropagation(); shush(); fn() }; box.append(b) })
    say.append(box); say.setAttribute('role', 'status')
  } else say.removeAttribute('role')
  say.classList.add('on'); sayW = say.offsetWidth; sayH = say.offsetHeight; put()
  const ms = options ? 14000 : 1500 + text.split(' ').length * 290
  talkEnd = now + ms; goal = now + Math.min(ms, text.split(' ').length * 160); timer = setTimeout(shush, ms)
  return true
}
function shush() { clearTimeout(timer); say.classList.remove('on', 'menu'); talkEnd = Math.min(talkEnd, performance.now()); talking = 0 }
let sayW = 0, sayH = 0, menuAt = 0, menuY = 0
function put() { // the bubble follows its head and stays on the screen
  if (!say.classList.contains('on')) return
  const head = y - S * big * 1.28, below = head - sayH - 26 < 8, l = clamp(x - sayW * (typing() ? 0.86 : x > innerWidth / 2 ? 0.7 : 0.3), 12, innerWidth - sayW - 12)
  if (below !== put.b) say.classList.toggle('below', (put.b = below))
  say.style.translate = `${l.toFixed(1)}px ${(below ? Math.min(y + 24, innerHeight - sayH - 14) : head - sayH - 20).toFixed(1)}px`
  say.style.setProperty('--tx', `${clamp(x - l, 24, sayW - 24).toFixed(0)}px`)
}

/* ── going places ── */
function go(path) { $$(`a[href="${path}"]`)[0]?.click() }

/* ── tricks ── */
const copies = (n) => { for (let i = 0; i < n; i++) { const c = body.cloneNode(true); c.removeAttribute('data-cursor'); c.tabIndex = -1; c.setAttribute('aria-hidden', 'true'); c.style.pointerEvents = 'none'; document.body.append(c); const d = (i - (n - 1) / 2) * S * 1.25 || S, X = x - S / 2, Y = y - S; c.animate([{ transform: `translate(${X}px,${Y}px)` }, { transform: `translate(${X + d * 0.5}px,${Y - 130}px) rotate(${d}deg)`, offset: 0.25, easing: 'ease-in' }, { transform: `translate(${X + d}px,${Y}px)`, offset: 0.45 }, { transform: `translate(${X + d}px,${Y - 34}px) scaleX(1.05)`, offset: 0.58 }, { transform: `translate(${X + d}px,${Y}px)`, offset: 0.7 }, { transform: `translate(${X}px,${Y}px)` }], { duration: 2100, easing: 'ease-out' }).onfinish = () => c.remove() } }
const TRICKS = [
  async () => { for (const t of [2.6, 2.6, 5]) { big = t; sv += 9; await wait(t === 5 ? 900 : 260) } big = 1; sv -= 9 }, // BIG
  async () => { happy = 2.4; copies(4); vyHop(); await wait(1500) },
  async () => { spin = 3; vyHop(420); happy = 2; await wait(1100) },
  async () => { const h = x; fall(); await wait(700); walk(x > innerWidth / 2 ? S : innerWidth - S); hold = 6; await wait(2600); walk(h) }, // a lap around the floor
]
let hopY = 0, hopV = 0
const vyHop = (v = 330) => { hopV = v }
function confetti(el) {
  if (calm) return
  const r = el.getBoundingClientRect()
  for (let n = 0; n < 9; n++) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); e.setAttribute('viewBox', '41 41 145 148'); e.setAttribute('class', 'key-bit'); e.innerHTML = `<path d="${MARK}"/>`
    e.style.cssText = `left:${r.left + r.width / 2 - 7}px;top:${r.top - 4}px;color:${['#ff98a2', '#fff', '#8a3f4a'][n % 3]}`; document.body.append(e)
    const dx = (Math.random() - 0.5) * 170, dy = -40 - Math.random() * 80, t = Math.random() * 720 - 360
    e.animate([{ transform: 'scale(.2)', opacity: 1 }, { transform: `translate(${dx * 0.7}px,${dy}px) rotate(${t * 0.6}deg)`, opacity: 1, offset: 0.45 }, { transform: `translate(${dx}px,${dy + 140}px) rotate(${t}deg) scale(.7)`, opacity: 0 }], { duration: 800 + Math.random() * 300, easing: 'cubic-bezier(.1,.7,.4,1)' }).onfinish = () => e.remove()
  }
}

/* ── a conversation ── */
const until = async (f, ms = 4000) => { const end = performance.now() + ms; let v; while (!(v = f()) && performance.now() < end) await wait(120); return v }
/** what is waiting for her: new messages and the setup list, read from the Overview page */
async function news() {
  const T = LINES.talk; if (page() !== '/') { keepQuiet = true; go('/') }
  const box = await until(() => $$('.stat').find((e) => /unread/i.test(e.textContent)) && !$('.spinner') && $$('.stat').find((e) => /unread/i.test(e.textContent)))
  await until(() => mode !== 'out', 3000); if (!box) return speak(LINES.failed[0], 2)
  const n = parseInt(box.textContent) || 0, left = $$('.checklist li:not(.ok)').map((e) => e.textContent.trim())
  hop(box, 0.12); happy = 1.5
  speak(T.mail(n), 2, [...(n ? [[n === 1 ? 'Read it' : 'Read them', () => go('/messages')]] : []), ['And?', () => { speak(left.length ? T.todo(left[0]) : T.alldone, 2) }], ['Thanks', () => {}, 1]])
}
async function newProject() { if (page() !== '/t/projects') { keepQuiet = true; go('/t/projects') } const b = await until(() => $$('.page-head .btn, .toolbar .btn').find((e) => /new|add/i.test(e.textContent))); b?.click() }
let keepQuiet = false
function talk() {
  const T = LINES.talk
  const trick = async () => { speak(pick(T.trick), 2); await wait(700); shush(); await pick(TRICKS)(); setTimeout(home, 1800) }
  happy = 0.6; vyHop(200)
  if (quiet) return speak('…', 2, [['Talk to me', () => { quiet = false; keep.set('buddy-quiet', '0'); speak(pick(T.loud), 2) }], ['Do a trick', trick, 1]])
  speak(pick(T.open), 2, [["What's new?", news], ['New project', newProject], ['Do a trick', trick, 1], ['Shh', () => { quiet = true; keep.set('buddy-quiet', '1'); speak(pick(T.quiet), 2) }, 1]])
}

/* ── touching it: click = talk, drag = pick up, let go = throw ── */
let grab = null
body.addEventListener('pointerdown', (e) => { if (e.button) return; grab = { x: e.clientX, y: e.clientY, dx: e.clientX - x, dy: e.clientY - y, on: false, tr: [] }; try { body.setPointerCapture(e.pointerId) } catch {} })
body.addEventListener('pointermove', (e) => {
  if (!grab) return
  if (!grab.on && Math.hypot(e.clientX - grab.x, e.clientY - grab.y) > 7) { grab.on = true; asleep = false; mode = 'drag'; host = null; shush(); speak(fresh(LINES.lift), 1) }
  if (grab.on) { x = e.clientX - grab.dx; y = e.clientY - grab.dy; grab.tr.push([performance.now(), e.clientX, e.clientY]); if (grab.tr.length > 6) grab.tr.shift() }
})
const letGo = () => {
  if (!grab) return
  const g = grab; grab = null
  if (!g.on) return
  g.t = performance.now(); body.dataset.dragged = '1'; setTimeout(() => delete body.dataset.dragged, 60)
  const a = g.tr[0], b = g.tr[g.tr.length - 1], dt = Math.max(16, b[0] - a[0]) / 1000, late = performance.now() - b[0] > 90
  vx = late ? 0 : clamp((b[1] - a[1]) / dt, -1900, 1900); vy = late ? 0 : clamp((b[2] - a[2]) / dt, -1900, 1500); mode = 'fall'; host = null
  // dropped gently on something it can sit on
  const el = late && $$(SEATS).find((s) => { const r = s.getBoundingClientRect(); return x > r.left && x < r.right && y > r.top - 40 && y < r.top + 46 && visible(s) })
  if (el) { const r = el.getBoundingClientRect(); hop(el, clamp((x - r.left) / r.width, 0.06, 0.94), 14) }
  else if (Math.hypot(vx, vy) > 900) setTimeout(() => speak(fresh(LINES.thrown), 1), 1300)
}
body.addEventListener('pointerup', letGo); body.addEventListener('pointercancel', letGo)
body.addEventListener('click', (e) => { e.stopPropagation(); if (body.dataset.dragged) return; if (asleep) { asleep = false; speak(pick(LINES.wake), 2); return } say.classList.contains('menu') ? shush() : talk() })
addEventListener('keydown', (e) => { lastMove = performance.now(); if (e.key === 'Escape') shush() })
document.addEventListener('pointerdown', (e) => { if (say.classList.contains('menu') && !say.contains(e.target) && !body.contains(e.target)) shush() }, true)

/* ── noticing things ── */
const PRESS = '.btn:not(.btn-sm)'
let over = null, overT = 0
addEventListener('pointermove', (e) => { mouse = { x: e.clientX, y: e.clientY, t: performance.now() }; lastMove = mouse.t; if (asleep && Math.hypot(e.clientX - x, e.clientY - y) < 120) { asleep = false; speak(fresh(LINES.wake), 1) } }, { passive: true })
addEventListener('pointerover', (e) => {
  if (e.pointerType === 'touch' || mode === 'out' || mode === 'drag') return
  const b = e.target.closest?.(PRESS), card = null
  if (b && b !== over && !b.disabled) {
    over = b; const r = b.getBoundingClientRect()
    if (r.top > S + 10 && !b.closest('.arc')) { hop(b, r.width > 150 ? 0.8 : 0.5); hold = 3 }
    const t = b.textContent.trim().toLowerCase(), k = Object.keys(LINES.buttons).find((w) => t.includes(w)); k && speak(fresh(LINES.buttons[k]), 1)
  } else if (!b) over = null
}, { passive: true })
addEventListener('pointerdown', (e) => { const b = e.target.closest?.(PRESS); if (b && !b.disabled) { confetti(b); happy = 1.6; if (host === b) { vyHop(380); spin = Math.random() < 0.5 ? 1 : 0 } } }, { passive: true })
let typed = 0
document.addEventListener('input', (e) => { const f = e.target; lastMove = performance.now(); if (f.tagName === 'TEXTAREA' && f.value.length > 220) speak(fresh(LINES.typingLong), 1) })
// saving, adding, deleting: the small message in the corner tells it what happened
new MutationObserver((list) => {
  for (const m of list) for (const e of m.addedNodes) {
    if (e.nodeType !== 1) continue
    const t = e.matches('.toast') ? e : e.querySelector('.toast')
    if (t) {
      const w = t.textContent
      if (t.classList.contains('is-err')) { sv -= 8; speak(pick(LINES.failed), 1) }
      else { happy = 3; const del = /deleted/i.test(w); if (!del) { spin = 2; vyHop(460); confetti(body) } speak(pick(del ? LINES.deleted : /added/i.test(w) ? LINES.added : /duplicated/i.test(w) ? LINES.copied : /upload/i.test(w) ? LINES.upload : LINES.saved), 1) }
      setTimeout(home, 3000)
    } else if (e.matches('.modal-bg') || e.querySelector('.modal-bg')) setTimeout(() => { const b = $('.modal'); if (b && mode !== 'out') { hop(b, 0.86); hold = 20; speak(LINES.asking[0], 1) } }, 260)
    else if (e.matches('.drawer-bg, .drawer') || e.querySelector('.drawer')) setTimeout(() => { const d = $('.drawer')?.getBoundingClientRect(); if (d && mode !== 'out') { hold = 9; if (d.left > S * 2) walk(d.left - S * 0.9); speak(fresh(LINES.editing), 1) } }, 420)
  }
}).observe(document.body, { subtree: true, childList: true })
addEventListener('scroll', () => { lastScroll = lastMove = performance.now(); asleep = false; if (say.classList.contains('menu') && Math.abs(scrollY - menuY) > 160) shush() }, { passive: true })

/* ── arriving on a page ── */
let arriving = 0
async function arrive(first) {
  const me = ++arriving
  body.style.display = 'none'; shush(); mode = 'out'; host = null; over = null; covered = 0
  wear.innerHTML = WEAR[forPage(CLOSET, page())] || ''
  eyes.style.visibility = ['visor'].includes(forPage(CLOSET, page())) ? 'hidden' : ''
  await wait(first ? 1700 : 450)
  if (me !== arriving) return
  big = 1; spin = 0; vx = 0; vy = 0; x = innerWidth - S * 0.66; y = calm ? floor() : -S; mode = calm ? 'sit' : 'fall'; body.style.display = ''; nextIdea = performance.now() + 14000
  await wait(1100)
  if (me !== arriving) return
  if (keepQuiet) { keepQuiet = false; return }
  const p = page(), known = forPage(Object.entries(LINES.pages), p), own = null, hour = new Date().getHours()
  if (first && !keep.get('buddy-met')) { keep.set('buddy-met', '1'); speak(LINES.hello[0], 1); setTimeout(() => speak(fresh(LINES.tip), 1), 7600) }
  else if (first) speak(hour < 5 ? LINES.night[0] : pick(LINES.back), 1)
  else speak(fresh(own ? [own] : known || LINES.pages['404']) || fresh(known || []), 1)
}

/* its own place: the empty edge on the right, where it covers no buttons */
const home = () => { if (mode === 'sit' && !host) walk(innerWidth) }

/* ── having ideas ── */
function idea(now) {
  nextIdea = now + 14000 + Math.random() * 12000
  if (calm || mode !== 'sit' || asleep || say.classList.contains('menu') || typing() || now - lastScroll < 700) return
  if (hold > 0) return
  if (now - lastMove > 38000) { asleep = true; shush(); return }
  const r = Math.random(), list = places()
  if (r < 0.5 && list.length) {
    const [el, f] = pick(list); hop(el, f)
    const k = Object.keys(LINES.places).find((s) => el.matches(s)); if (k && Math.random() < 0.7) return void setTimeout(() => speak(fresh(LINES.places[k]), 0), 1100)
  } else if (r < 0.72) { if (host) fall(); setTimeout(home, 1300) }
  else if (r < 0.8) { vyHop(300); spin = 1 }
  setTimeout(() => {
    if (LINES.anywhere.every((t) => told.has(t))) LINES.anywhere.forEach((t) => told.delete(t))
    speak((Math.random() < 0.6 && fresh(forPage(Object.entries(LINES.pages), page()) || [])) || fresh(LINES.anywhere), 0)
  }, 1300)
}

/* ── every frame ── */
const set = (el, k, v) => { const c = (el._bd ||= {}); if (c[k] !== v) el.style[k] = c[k] = v }
let last = performance.now(), atEnd = false
function frame(now) {
  requestAnimationFrame(frame)
  const dt = Math.min(0.04, (now - last) / 1000); last = now
  const busy = document.documentElement.classList.contains('page-changing'), blocked = now > frame.look ? ((frame.look = now + 180), (frame.block = !!$('.login'))) : frame.block
  if (busy || blocked) { if (mode !== 'out' || busy) { mode = 'out'; body.style.display = 'none'; shush(); arriving++ } frame.gone = true; return }
  if (frame.gone || page() !== here) { frame.gone = false; here = page(); arrive(false); return }
  if (mode === 'out') return
  const F = floor(); hold -= dt
  if (mode === 'sit') {
    const [tx, ty] = seat()
    if (host && (!host.isConnected || ty < S + 62 || ty > F + 4 || tx < 10 || tx > innerWidth - 10 || !visible(host))) { const quick = now - lastScroll < 200; vy = 0; fall(); if (quick && Math.random() < 0.3) speak(fresh(LINES.fall), 1) } else { x = tx; y = ty }
    if (!host && x > innerWidth - S * 0.5) x = innerWidth - S * 0.6
  } else if (mode === 'walk') {
    const v = (hold > 3 ? 420 : 105) * (small() ? 0.8 : 1), d = walkTo - x; face = Math.sign(d) || face; x += Math.sign(d) * Math.min(Math.abs(d), v * dt); y = F
    if (Math.abs(d) < 2) mode = 'sit'
  } else if (mode === 'jump' && host && !host.isConnected) { vx = vy = 0; fall() // what it was jumping to is gone
  } else if (mode === 'jump') {
    jump.t = Math.min(1, jump.t + dt / jump.dur); const [tx, ty] = seat(), k = jump.t
    x = jump.x0 + (tx - jump.x0) * k; y = jump.y0 + (ty - jump.y0) * k - 4 * jump.h * k * (1 - k); rot = jump.flip * 360 * (k * k * (3 - 2 * k)) * face
    if (k === 1) { mode = 'sit'; rot = 0; sv = -9 }
  } else if (mode === 'fall') {
    vy += 2500 * dt; x += vx * dt; y += vy * dt; rot += vx * dt * 0.5
    if (x < S / 2) { x = S / 2; vx = Math.abs(vx) * 0.65 } if (x > innerWidth - S / 2) { x = innerWidth - S / 2; vx = -Math.abs(vx) * 0.65 }
    if (y >= F) { y = F; if (vy > 700) { vy *= -0.38; vx *= 0.7; sv = -11 } else { vy = vx = 0; mode = 'sit'; rot = 0; sv = -9 } }
  }
  // springs, hops, spins
  sv += ((1 - sq) * 330 - sv * 14) * dt; sq = clamp(sq + sv * dt, 0.66, 1.3)
  if (hopV || hopY > 0) { hopV -= 1500 * dt; hopY += hopV * dt; if (hopY <= 0) { hopY = 0; hopV = 0; sv = -8; spin = 0 } }
  frame.big = (frame.big ?? 1) + (big - (frame.big ?? 1)) * Math.min(1, dt * 12)
  const T = now / 1000, step = mode === 'walk' ? Math.abs(Math.sin(T * (hold > 3 ? 19 : 11))) * 6 : 0, speaking = now < goal, chat = speaking && !calm ? Math.sin(T * 24) * 0.045 : 0
  const s = calm ? 1 : clamp(sq + chat + Math.sin(T * (asleep ? 1.6 : 3)) * (asleep ? 0.045 : 0.02), 0.6, 1.35), lean = mode === 'walk' ? Math.sin(T * (hold > 3 ? 19 : 11)) * 7 : mode === 'drag' ? Math.sin(T * 9) * 12 : asleep ? 6 : Math.sin(T * 1.5) * 2.5
  set(body, 'transform', `translate(${(x - S / 2).toFixed(1)}px,${(y - S - hopY - step).toFixed(1)}px)`)
  set(svg, 'transformOrigin', mode === 'jump' || mode === 'fall' || hopY > 4 ? '50% 55%' : mode === 'drag' ? '50% 10%' : '50% 100%')
  set(svg, 'transform', `rotate(${(calm ? 0 : rot + lean + (hopY > 0 ? spin * clamp(hopY / 40, 0, 1) * 360 * ((T * 1.4) % 1) : 0)).toFixed(1)}deg) scale(${((1 / Math.sqrt(s)) * frame.big).toFixed(3)},${(s * frame.big).toFixed(3)})`)
  // face
  happy -= dt; blink -= dt; if (blink < 0) blink = 1.6 + Math.random() * 3.2
  const near = now - mouse.t < 4000, field = typing() ? document.activeElement.getBoundingClientRect() : null, lx = field ? field.left + Math.min(field.width, 200) : mouse.x, ly = field ? field.top : mouse.y
  look[0] += ((near || field ? clamp((lx - x) * 0.045, -11, 11) : mode === 'walk' ? face * 9 : Math.sin(T * 0.7) * 7) - look[0]) * Math.min(1, dt * 9)
  look[1] += ((near || field ? clamp((ly - y + S / 2) * 0.03, -8, 8) : 0) - look[1]) * Math.min(1, dt * 9)
  const m = `translate(${look[0].toFixed(1)}px,${look[1].toFixed(1)}px)`, closed = asleep || covered
  set(joy, 'display', !closed && happy > 0 ? '' : 'none'); set(shut, 'display', closed ? '' : 'none'); set(eyes, 'display', closed || happy > 0 ? 'none' : '')
  set(joy, 'transform', m); set(eyes, 'transform', `${m} translateY(70px) scaleY(${blink < 0.12 ? 0.12 : 1}) translateY(-70px)`)
  if (asleep !== frame.z) { frame.z = asleep; $$('.bd-z', body).forEach((e) => e.remove()); if (asleep) for (let i = 0; i < 3; i++) body.append(Object.assign(document.createElement('i'), { className: 'bd-z', textContent: 'z' })) }
  put()
  // the end of the page
  if (now - lastScroll < 250 && now > frame.end) {
    frame.end = now + 200
    const end = scrollY > 500 && scrollY + innerHeight > document.documentElement.scrollHeight - 60
    if (end && !atEnd) speak(fresh(LINES.scrollEnd), 1); atEnd = end
  }
  if (now > nextIdea) idea(now)
}
frame.look = frame.end = 0
requestAnimationFrame(frame)
arrive(true)

/* ── the VR page: these settings belong to me now, not to the cat ── */
const RENAME = [['Your room', 'The keyboard room'], ['The cat', 'The character'], ['The little cat who walks around the room, sleeps in her bed and purrs when petted.', 'Your logo, alive. It hops over the keyboard with you, talks, and can be picked up and thrown.'], ['Show the cat', 'Show the character'],
  ['Texts, colours, the cat, the car and the four stations of your VR site. Save, then reload the VR site to see the changes.', 'Texts, the character, the car and the four stations of your VR site. Save, then reload the VR site to see the changes.'], ['The door next to the desk, the pink night outside, your house and the car.', 'The GO OUT key, the pink night outside, your house and the car.'], ['Door to the outside', 'GO OUT key'], ['Off = the room only, no door, no outside', 'Off = the keyboard only, no outside']]
const GONE = ['Her name', 'Fur colour', 'Eye colour', 'Collar colour', 'Fairy lights on the ceiling', 'Rain on the window', 'Desk hint · title', 'Desk hint · text', 'Hint once a CD is loaded', 'Line under your name on the neon sign', 'Sign over the door']
let vrPage = 0
const tidy = () => { vrPage = 0; if (page() !== '/vr') return
  const w = document.createTreeWalker($('.main') || document.body, NodeFilter.SHOW_TEXT); let n
  while ((n = w.nextNode())) { const t = n.nodeValue.trim(), hit = t && RENAME.find(([a]) => a === t); if (hit) n.nodeValue = hit[1]; else if (GONE.includes(t)) { const f = n.parentElement.closest('.field'); if (f) f.style.display = 'none' } } }
new MutationObserver(() => { if (!vrPage && page() === '/vr') vrPage = setTimeout(tidy, 60) }).observe(document.body, { subtree: true, childList: true })
