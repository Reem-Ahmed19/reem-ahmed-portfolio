import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Scramble } from '../ui/Scramble'
import { scroller, lockScroll } from '../../lib/lenis'
import { MAIN_LINKS } from '../../lib/nav'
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
        <nav className="site-nav" aria-label="Main">
          {MAIN_LINKS.map((n) => {
            const active = n.match.some((m) => pathname === m || pathname.startsWith(m + '/'))
            return (
              <Link key={n.to} to={n.to} className={`nav-link ${active ? 'active' : ''}`} aria-current={active ? 'page' : undefined}>
                <Scramble text={n.label} />
              </Link>
            )
          })}
        </nav>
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
