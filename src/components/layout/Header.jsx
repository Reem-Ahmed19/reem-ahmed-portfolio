import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Scramble } from '../ui/Scramble'
import { scroller, lockScroll } from '../../lib/lenis'
import { MAIN_LINKS, GROUPS } from '../../lib/nav'
import { Menu } from './Menu'
import { Logo } from '../ui/Logo'

export function Header() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  // hide on scroll down, show on scroll up
  useEffect(() => {
    let last = 0
    const onScroll = () => {
      const y = scroller.lenis?.scroll ?? window.scrollY
      setHidden(y > 200 && y > last)
      setScrolled(y > 40)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    lockScroll(open)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <header className={`site-hdr ${hidden && !open ? 'is-up' : ''} ${scrolled ? 'is-solid' : ''}`}>
        <Link to="/" className="brand" aria-label="Reem Ahmed, home">
          <Logo withName size={38} />
        </Link>
        <TopNav pathname={pathname} />
        <button
          className={`menu-btn ${open ? 'is-open' : ''}`}
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="menu"
        >
          <span className="menu-btn-txt">
            <span className={`mb-roll ${open ? 'is-open' : ''}`}>
              <span>Menu</span>
              <span>Close</span>
            </span>
          </span>
          <span className="menu-btn-disc" />
        </button>
      </header>
      <Menu open={open} onClose={() => setOpen(false)} />
    </>
  )
}

const pad = (n) => String(n).padStart(2, '0')

/**
 * Top bar links as a little "deck":
 *  - a glass pill holds the links, a pink puck slides to whichever one you hover (and rests on the current page)
 *  - every link has its side letter (A–D) like a record side
 *  - hovering opens a small track list of that section's pages
 */
function TopNav({ pathname }) {
  const wrap = useRef()
  const links = useRef([])
  const [hover, setHover] = useState(null)
  const [puck, setPuck] = useState(null)
  const activeIdx = MAIN_LINKS.findIndex((n) => n.match.some((m) => pathname === m || pathname.startsWith(m + '/')))
  const target = hover ?? (activeIdx >= 0 ? activeIdx : null)

  useLayoutEffect(() => {
    const place = () => {
      const el = links.current[target]
      if (!el || !wrap.current) return setPuck((p) => (p ? { ...p, on: false } : null))
      const a = el.getBoundingClientRect()
      const b = wrap.current.getBoundingClientRect()
      setPuck({ x: a.left - b.left, w: a.width, on: true })
    }
    place()
    window.addEventListener('resize', place)
    document.fonts?.ready.then(place)
    return () => window.removeEventListener('resize', place)
  }, [target])

  let n = 0
  return (
    <nav className="site-nav" aria-label="Main" ref={wrap} onMouseLeave={() => setHover(null)}>
      <span
        className={`nav-puck ${puck?.on ? 'is-on' : ''} ${hover !== null ? 'is-hover' : ''}`}
        style={puck ? { transform: `translateX(${puck.x}px)`, width: puck.w } : undefined}
        aria-hidden
      />
      {MAIN_LINKS.map((l, i) => {
        const active = i === activeIdx
        const group = GROUPS[i]
        return (
          <div key={l.to} className={`nav-item ${hover === i ? 'is-hover' : ''}`} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)}>
            <Link
              ref={(el) => (links.current[i] = el)}
              to={l.to}
              className={`nav-link ${active ? 'active' : ''} ${target === i ? 'is-lit' : ''}`}
              aria-current={active ? 'page' : undefined}
            >
              <span className="nav-side">{String.fromCharCode(65 + i)}</span>
              <Scramble text={l.label} />
              {active && <span className="nav-spin" aria-hidden />}
            </Link>
            {group && group.items.length > 1 && (
              <div className="nav-drop" role="group" aria-label={`${l.label} pages`}>
                <p className="nav-drop-head">
                  <span>SIDE {String.fromCharCode(65 + i)}</span> {group.label}
                </p>
                {group.items.map((it, k) => {
                  n++
                  return (
                    <Link key={it.to} to={it.to} className={`nav-track ${pathname === it.to ? 'is-now' : ''}`} style={{ '--k': k }}>
                      <span className="nt-n">{pad(k + 1)}</span>
                      <span className="nt-t">
                        <b>{it.label}</b>
                        <small>{it.desc}</small>
                      </span>
                      <span className="nt-play" aria-hidden />
                    </Link>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </nav>
  )
}
