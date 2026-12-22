// Always the newest version. A browser can keep an old copy of the page (an open tab, a restored tab, the Quest browser).
// This asks the server which files belong to the site now, and loads the page again when they changed.
const key = (d) => [...d.querySelectorAll('head script[src], head script[type="importmap"]')].map((s) => s.getAttribute('src') || s.textContent.trim())
const mine = new Set(key(document))
let last = 0, waiting = false

// never in the middle of a VR visit or a message somebody is writing
const busy = () => !!document.querySelector('.vr.is-started') || [...document.querySelectorAll('input, textarea')].some((e) => e.type !== 'checkbox' && e.type !== 'radio' && e.value && e.value !== e.defaultValue)

async function check() {
  if (Date.now() - last < 15000) return
  last = Date.now()
  try {
    const r = await fetch('/index.html', { cache: 'no-store' })
    if (!r.ok) return
    const now = key(new DOMParser().parseFromString(await r.text(), 'text/html'))
    if (!now.length || now.every((k) => mine.has(k))) return
    const sign = now.join('|')
    try { if (sessionStorage.getItem('fresh') === sign) return; sessionStorage.setItem('fresh', sign) } catch { if (waiting) return }
    waiting = true
    update()
  } catch { /* offline: keep what we have */ }
}
const update = () => (busy() ? setTimeout(update, 1500) : location.reload())

check()
addEventListener('pageshow', (e) => { if (e.persisted) { last = 0; check() } })
document.addEventListener('visibilitychange', () => { if (!document.hidden) check() })
let path = location.pathname
setInterval(() => { if (location.pathname !== path) { path = location.pathname; check() } }, 700)
