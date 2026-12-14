import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { GROUPS } from '../../lib/nav'
import { useData } from '../../lib/useData'
import { getProfile } from '../../lib/api'
import './menu.css'
import { Logo } from '../ui/Logo'

/** label split into letters twice, so each letter can roll up on hover */
function Roll({ text }) {
  const chars = [...text]
  return (
    <span className="roll" aria-label={text}>
      {chars.map((c, i) => (
        <span key={i} className="roll-c" style={{ '--i': i }} aria-hidden>
          <span>{c === ' ' ? ' ' : c}</span>
          <span>{c === ' ' ? ' ' : c}</span>
        </span>
      ))}
    </span>
  )
}

const pad = (n) => String(n).padStart(2, '0')

/**
 * The menu is a CD player:
 *  - curtains drop in with a liquid curved edge (pink first, then black)
 *  - every page is a numbered "track"; hovering rolls its letters and sweeps a pink bar
 *  - a big disc spins faster on hover and shows the track name on its label
 *  - an LCD shows "now playing", a running timer and dancing EQ bars
 *  - the hovered page name slides by as a giant outline word behind everything
 */
export function Menu({ open, onClose }) {
  const root = useRef()
  const tl = useRef()
  const spin = useRef()
  const { pathname } = useLocation()
  const { data: profile } = useData(getProfile, [])
  const tracks = useMemo(() => GROUPS.flatMap((g) => g.items.map((it) => ({ ...it, group: g.label }))), [])
  const current = tracks.find((t) => t.to === pathname)
  const [hover, setHover] = useState(null)
  const shown = hover || current || tracks[0]
  const n = tracks.indexOf(shown) + 1
  const [secs, setSecs] = useState(0)

  // open / close timeline (played forwards to open, reversed to close)
  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      gsap.set(root.current, { autoAlpha: 0 })
      tl.current = gsap
        .timeline({ paused: true })
        .set(root.current, { autoAlpha: 1 })
        .fromTo(q('.mc-pink'), { yPercent: -100, borderBottomLeftRadius: '50% 40%', borderBottomRightRadius: '50% 40%' }, { yPercent: 0, borderBottomLeftRadius: '0% 0%', borderBottomRightRadius: '0% 0%', duration: 0.7, ease: 'power4.inOut' })
        .fromTo(q('.mc-black'), { yPercent: -100, borderBottomLeftRadius: '50% 40%', borderBottomRightRadius: '50% 40%' }, { yPercent: 0, borderBottomLeftRadius: '0% 0%', borderBottomRightRadius: '0% 0%', duration: 0.75, ease: 'power4.inOut' }, 0.12)
        .fromTo(q('.m-mini'), { opacity: 0, y: -24, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'expo.out' }, 0.5)
        .fromTo(q('.mg-label'), { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.4, stagger: 0.06 }, 0.55)
        .fromTo(q('.mt'), { yPercent: 120, rotateX: -80, opacity: 0 }, { yPercent: 0, rotateX: 0, opacity: 1, duration: 0.8, ease: 'expo.out', stagger: 0.035 }, 0.55)
        .fromTo(q('.m-player'), { opacity: 0, scale: 0.6, rotate: -90 }, { opacity: 1, scale: 1, rotate: 0, duration: 1.1, ease: 'expo.out' }, 0.6)
        .fromTo(q('.m-lcd, .m-foot > *'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.06 }, 0.8)
        .fromTo(q('.m-word'), { opacity: 0 }, { opacity: 1, duration: 0.8 }, 0.7)
      // the disc spins forever; hovering speeds it up
      spin.current = gsap.to(q('.m-disc'), { rotate: 360, duration: 6, ease: 'none', repeat: -1 })
    },
    { scope: root },
  )

  useEffect(() => {
    if (!tl.current) return
    if (open) tl.current.timeScale(1).play()
    else tl.current.timeScale(1.6).reverse()
  }, [open])

  // disc speed + LCD timer follow the hover
  useEffect(() => {
    if (spin.current) gsap.to(spin.current, { timeScale: hover ? 5 : 1, duration: 0.8, ease: 'power2.out' })
    setSecs(0)
    if (!hover || !open) return
    const id = setInterval(() => setSecs((s) => s + 1), 1000)
    return () => clearInterval(id)
  }, [hover, open])

  // disc tilts toward the mouse
  useEffect(() => {
    if (!open) return
    const player = root.current.querySelector('.m-player')
    const rx = gsap.quickTo(player, 'rotateX', { duration: 0.8, ease: 'power3.out' })
    const ry = gsap.quickTo(player, 'rotateY', { duration: 0.8, ease: 'power3.out' })
    const move = (e) => {
      ry((e.clientX / innerWidth - 0.5) * 24)
      rx(-(e.clientY / innerHeight - 0.5) * 18)
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [open])

  useEffect(() => setHover(null), [open])

  let k = 0
  return (
    <div id="menu" ref={root} className={`m ${open ? 'is-open' : ''}`} aria-hidden={!open} role="dialog" aria-label="Site menu">
      <div className="mc-pink" />
      <div className="mc-black" />

      {/* giant outline word of the hovered page */}
      <div className="m-word" aria-hidden key={shown.to}>
        <span>{shown.label} ✦ {shown.label} ✦ {shown.label} ✦ </span>
      </div>

      <div className="m-inner">
        {/* phone only: a small "now playing" player on top of the list */}
        <div className="m-mini" aria-hidden>
          <div className={`m-mini-disc ${hover ? 'is-fast' : ''}`}>
            <span />
          </div>
          <div className="m-mini-txt">
            <small>{hover ? '▶ Now playing' : '❚❚ You are on'}</small>
            <b key={shown.to}>{shown.label}</b>
            <span>
              Track {pad(n)} / {pad(tracks.length)} · {shown.group}
            </span>
          </div>
          <div className="m-mini-eq">
            {Array.from({ length: 5 }).map((_, i) => (
              <i key={i} style={{ '--d': `${0.45 + i * 0.12}s` }} />
            ))}
          </div>
        </div>
        <nav className="m-list" aria-label="All pages" onMouseLeave={() => setHover(null)}>
          {GROUPS.map((g, gi) => (
            <div key={g.key} className="mg">
              <p className="mg-label">
                <span className="pink">SIDE {String.fromCharCode(65 + gi)}</span>
                <span className="mg-sep"> · </span>
                <span>{g.label}</span>
              </p>
              <ul>
                {g.items.map((it) => {
                  const idx = ++k
                  const t = tracks[idx - 1]
                  return (
                    <li key={it.to} className={`mt ${hover && hover.to !== it.to ? 'is-dim' : ''}`}>
                      <NavLink
                        to={it.to}
                        end
                        tabIndex={open ? 0 : -1}
                        onMouseEnter={() => setHover(t)}
                        onFocus={() => setHover(t)}
                        onClick={onClose}
                        className="mt-link"
                      >
                        <span className="mt-n">{pad(idx)}</span>
                        <span className="mt-t">
                          <Roll text={it.label} />
                        </span>
                        <span className="mt-eq" aria-hidden>
                          <i /><i /><i /><i />
                        </span>
                        <span className="mt-go" aria-hidden />
                      </NavLink>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        <aside className="m-side" aria-hidden>
          <div className="m-player">
            <div className={`m-disc ${hover ? 'is-fast' : ''}`}>
              <span className="m-disc-label">
                <Logo size={30} animate={false} className="m-disc-logo" />
                <b>{shown.label}</b>
                <small>TRACK {pad(n)}</small>
              </span>
            </div>
            <div className="m-arm" />
          </div>
          <div className="m-lcd">
            <div className="lcd-top">
              <span>{hover ? '▶ NOW PLAYING' : '❚❚ READY'}</span>
              <span>
                {pad(Math.floor(secs / 60))}:{pad(secs % 60)}
              </span>
            </div>
            <div className="lcd-title">
              <span>
                {pad(n)} · {shown.label.toUpperCase()} · {shown.group.toUpperCase()}
              </span>
            </div>
            <p className="lcd-desc">{shown.desc}</p>
            <div className={`lcd-eq ${hover ? 'is-on' : ''}`}>
              {Array.from({ length: 22 }).map((_, i) => (
                <i key={i} style={{ '--d': `${(i * 37) % 9 / 10 + 0.4}s` }} />
              ))}
            </div>
          </div>
        </aside>
      </div>

      <div className="m-foot">
        <Link to="/" className="m-home" tabIndex={open ? 0 : -1} onClick={onClose}>
          ⏏ Back to the desk
        </Link>
        <span className="m-socials">
          {profile?.socials?.map((s) => (
            <a key={s.label} href={s.url} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1}>
              {s.label}
            </a>
          ))}
        </span>
        <span className="m-esc">Esc to close</span>
      </div>
    </div>
  )
}
