import { useLayoutEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import gsap from 'gsap'
import { GROUPS, labelFor } from '../../lib/nav'
import './transition.css'
import { Logo } from '../ui/Logo'

const STRIPS = 7
const TRACKS = GROUPS.flatMap((g) => g.items)
const pad = (n) => String(n).padStart(2, '0')

/** what to show for the page we're going to */
function infoFor(path) {
  const i = TRACKS.findIndex((t) => t.to === path)
  if (i >= 0) return { title: TRACKS[i].label, track: `TRACK ${pad(i + 1)}`, sub: TRACKS[i].desc }
  const slug = path.split('/')[2]
  const pretty = slug ? slug.replace(/-/g, ' ') : labelFor(path)
  if (path.startsWith('/work/')) return { title: pretty, track: 'PROJECT', sub: 'Loading the case study' }
  if (path.startsWith('/folders/')) return { title: pretty, track: 'FOLDER', sub: 'Opening the folder' }
  if (path === '/') return { title: 'Home', track: 'SIDE A', sub: 'Back to the desk' }
  return { title: labelFor(path), track: '404', sub: '' }
}

/**
 * Page change = changing the disc:
 *  1. striped shutters sweep in (pink, then black)
 *  2. a disc rolls in and spins up, the page name rolls up letter by letter,
 *     "now playing" is handwritten underneath, a counter loads 00 → 100
 *  3. the shutters slide away from the middle and reveal the new page
 */
export function PageTransition() {
  const { pathname } = useLocation()
  const first = useRef(true)
  const root = useRef()
  const [run, setRun] = useState(null)

  useLayoutEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setRun({ key: Date.now(), ...infoFor(pathname) })
  }, [pathname])

  useLayoutEffect(() => {
    if (!run || !root.current) return
    const q = gsap.utils.selector(root)
    const count = { v: 0 }
    const tl = gsap.timeline({ onComplete: () => setRun(null) })

    tl.set(root.current, { autoAlpha: 1 })
      // 1, shutters in
      .fromTo(q('.pt-strip.pink'), { scaleX: 0, transformOrigin: 'left center' }, { scaleX: 1, duration: 0.42, ease: 'power3.inOut', stagger: 0.035 }, 0)
      .fromTo(q('.pt-strip.dark'), { scaleX: 0, transformOrigin: 'left center' }, { scaleX: 1, duration: 0.42, ease: 'power3.inOut', stagger: 0.035 }, 0.1)
      // 2, disc rolls in and spins up
      .fromTo(q('.pt-disc'), { xPercent: -260, rotate: -540, scale: 0.6, opacity: 0 }, { xPercent: 0, rotate: 0, scale: 1, opacity: 1, duration: 0.75, ease: 'expo.out' }, 0.4)
      .to(q('.pt-disc-spin'), { rotate: 720, duration: 1.1, ease: 'power2.in' }, 0.5)
      // page name rolls up, letter by letter
      .fromTo(q('.pt-char'), { yPercent: 115, rotateX: -70, opacity: 0 }, { yPercent: 0, rotateX: 0, opacity: 1, duration: 0.55, ease: 'back.out(1.6)', stagger: 0.025 }, 0.5)
      .fromTo(q('.pt-script'), { clipPath: 'inset(-30% 100% -40% -5%)' }, { clipPath: 'inset(-30% -5% -40% -5%)', duration: 0.7, ease: 'power2.inOut' }, 0.7)
      .fromTo(q('.pt-meta, .pt-corner'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.05 }, 0.55)
      .fromTo(q('.pt-bar i'), { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: 'power1.inOut' }, 0.5)
      .to(count, {
        v: 100,
        duration: 0.8,
        ease: 'power1.inOut',
        onUpdate: () => {
          const el = root.current?.querySelector('.pt-count')
          if (el) el.textContent = pad(Math.round(count.v)).padStart(3, '0')
        },
      }, 0.5)
      // 3, everything leaves, shutters open from the middle
      .to(q('.pt-center, .pt-corner'), { opacity: 0, y: -24, duration: 0.3, ease: 'power2.in' }, 1.35)
      .to(q('.pt-strip.dark'), { scaleX: 0, transformOrigin: 'right center', duration: 0.45, ease: 'power3.inOut', stagger: { each: 0.035, from: 'center' } }, 1.5)
      .to(q('.pt-strip.pink'), { scaleX: 0, transformOrigin: 'right center', duration: 0.45, ease: 'power3.inOut', stagger: { each: 0.035, from: 'center' } }, 1.58)
      .set(root.current, { autoAlpha: 0 })

    return () => tl.kill()
  }, [run])

  if (!run) return null
  return (
    <div className="pt" ref={root} key={run.key} aria-hidden>
      <div className="pt-strips">
        {Array.from({ length: STRIPS }).map((_, i) => (
          <div key={i} className="pt-row" style={{ '--i': i }}>
            <span className="pt-strip pink" />
            <span className="pt-strip dark" />
          </div>
        ))}
      </div>

      <div className="pt-center">
        <div className="pt-disc">
          <div className="pt-disc-spin">
            <span className="pt-disc-label">
              <Logo size={28} animate={false} className="pt-disc-logo" />
            </span>
          </div>
        </div>
        <div className="pt-text">
          <p className="pt-meta">
            <span className="pink">▶</span> {run.track}
          </p>
          <h2 className="pt-title">
            {/* words stay whole when the title wraps; letters inside them roll up */}
            {run.title.split(' ').map((w, wi) => (
              <span key={wi} className="pt-word">
                {[...w].map((c, i) => (
                  <span key={i} className="pt-char">
                    {c}
                  </span>
                ))}
              </span>
            ))}
          </h2>
          <span className="pt-script">now playing</span>
          {run.sub && <p className="pt-meta pt-sub">{run.sub}</p>}
        </div>
      </div>

      <div className="pt-corner pt-tl">
        <Logo withName size={34} animate={false} />
      </div>
      <div className="pt-corner pt-br">
        <span className="pt-count">000</span>
        <span className="pt-bar">
          <i />
        </span>
      </div>
    </div>
  )
}
