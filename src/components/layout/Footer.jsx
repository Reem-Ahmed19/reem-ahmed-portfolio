import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Marquee } from '../ui/Marquee'
import { useData } from '../../lib/useData'
import { getProfile } from '../../lib/api'
import { scroller } from '../../lib/lenis'
import { GROUPS } from '../../lib/nav'
import { Script } from '../ui/Script'
import { Logo } from '../ui/Logo'

function Clock() {
  const [t, setT] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setT(new Date()), 30_000)
    return () => clearInterval(id)
  }, [])
  return <span>{t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
}

export function Footer() {
  const { data: profile } = useData(getProfile, [])
  const toTop = () => (scroller.lenis ? scroller.lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: 'smooth' }))
  return (
    <footer className="footer">
      <Link to="/contact" className="footer-cta" data-cursor="Say hi">
        <Marquee speed={22} items={["LET'S TALK", '✦', 'START A PROJECT', '✦']} big />
      </Link>
      <div className="footer-grid">
        {GROUPS.filter((g) => g.key !== 'contact').map((g) => (
          <div key={g.key}>
            <p className="mono pink">◖ {g.label}</p>
            <ul className="footer-links">
              {g.items.map((it) => (
                <li key={it.to}>
                  <Link to={it.to}>{it.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <p className="mono pink">◖ Say hello</p>
          {profile && (
            <a className="footer-mail" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
          )}
          <ul className="footer-links inline">
            {profile?.socials?.map((s) => (
              <li key={s.label}>
                <a href={s.url} target="_blank" rel="noreferrer">
                  {s.label} ↗
                </a>
              </li>
            ))}
          </ul>
          <p className="footer-meta">
            Local time <Clock /> · {profile?.availability}
          </p>
        </div>
      </div>
      <div className="footer-bottom">
        <span className="footer-sign">
          <Logo size={30} animate={false} />
          © {new Date().getFullYear()} Reem Ahmed
        </span>
        <button className="mono" onClick={toTop}>
          Back to top ↑
        </button>
      </div>
      <div className="footer-giant has-script" aria-hidden>
        <span className="pink">REEM</span>AHMED
        <Script text="thanks for scrolling" className="script-footer" />
      </div>
    </footer>
  )
}
