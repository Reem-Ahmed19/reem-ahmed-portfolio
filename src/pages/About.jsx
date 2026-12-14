import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHead, NextLink, Loading } from '../components/ui/bits'
import { ScrollWords, Reveal, ClipReveal, Parallax, SplitText } from '../components/ui/motion'
import { Marquee } from '../components/ui/Marquee'
import { useData } from '../lib/useData'
import { getProfile } from '../lib/api'

const PRINCIPLES = [
  { t: 'Clarity first', d: 'If someone has to think about the interface, it isn’t done yet.' },
  { t: 'Design in the browser', d: 'I prototype in code early. Real constraints make better ideas.' },
  { t: 'Details on purpose', d: 'Motion and type should explain something, not just decorate.' },
  { t: 'Test with people', d: 'Five quick tests beat fifty opinions in a meeting.' },
]

function Portrait({ src }) {
  const [broken, setBroken] = useState(false)
  return (
    <ClipReveal className="portrait">
      <Parallax speed={0.15}>
        {src && !broken ? (
          <img src={src} alt="Portrait of Reem Ahmed" onError={() => setBroken(true)} />
        ) : (
          <div className="portrait-ph">
            <span>Your photo</span>
            <small className="mono">public/about/portrait.jpg</small>
          </div>
        )}
      </Parallax>
    </ClipReveal>
  )
}

export default function About() {
  const { data: p, loading } = useData(getProfile, [])
  return (
    <div className="page">
      <PageHead pageKey="about" />
      {loading && <Loading />}
      {p && (
        <>
          <section className="section about-grid">
            <Portrait src={p.portrait_url} />
            <div className="about-copy">
              <ScrollWords text={p.bio} />
              <Reveal className="facts" stagger={0.08}>
                <div><span className="mono">Role</span><strong>{p.role}</strong></div>
                <div><span className="mono">Age</span><strong>21</strong></div>
                <div><span className="mono">Studies</span><strong>UI/UX · EUI, year 4</strong></div>
                <div><span className="mono">Status</span><strong>{p.availability}</strong></div>
              </Reveal>
            </div>
          </section>

          <Marquee items={['RESEARCH', '◖', 'INTERFACE', '◖', 'MOTION', '◖', 'CODE', '◖']} reverse speed={24} />

          <section className="section">
            <div className="sec-head">
              <p className="mono pink">◖ How I think</p>
              <SplitText as="h2" text="Four rules I design by" className="sec-title" />
            </div>
            <Reveal className="principles" stagger={0.1}>
              {PRINCIPLES.map((x, i) => (
                <article key={x.t} className="principle">
                  <span className="mono pink">0{i + 1}</span>
                  <h3>{x.t}</h3>
                  <p>{x.d}</p>
                </article>
              ))}
            </Reveal>
          </section>

          <section className="section about-links">
            <Link to="/resume" className="btn btn-pink">Read my resume</Link>
            <Link to="/experience" className="btn">Experience</Link>
            <Link to="/education" className="btn">Education</Link>
          </section>
          <NextLink to="/skills" eyebrow="Next ◖" title="Skills & tools" />
        </>
      )}
    </div>
  )
}
