import { useEffect, useState } from 'react'
import { PageHead, Loading, ErrorState, NextLink } from '../components/ui/bits'
import { Reveal, SplitText } from '../components/ui/motion'
import { useData } from '../lib/useData'
import { getEducation } from '../lib/api'
import { lockScroll } from '../lib/lenis'

// cards tilt towards the cursor
function tilt(e) {
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  const x = (e.clientX - r.left) / r.width - 0.5
  const y = (e.clientY - r.top) / r.height - 0.5
  el.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`
  el.style.setProperty('--mx', `${(x + 0.5) * 100}%`)
  el.style.setProperty('--my', `${(y + 0.5) * 100}%`)
}
const untilt = (e) => (e.currentTarget.style.transform = '')

function CertCard({ d, onOpen }) {
  return (
    <article className="cert" onMouseMove={tilt} onMouseLeave={untilt}>
      {d.image_url && (
        <button className="cert-img" onClick={() => onOpen(d)} data-cursor="View" aria-label={`View certificate: ${d.title}`}>
          <img src={d.image_url} alt="" loading="lazy" />
        </button>
      )}
      <div className="cert-body">
        <span className="cert-year">{d.year}</span>
        <h3>{d.title}</h3>
        <p className="cert-place">{d.place}</p>
        <p>{d.description}</p>
      </div>
    </article>
  )
}

/** full-screen view of a certificate */
function Lightbox({ item, onClose }) {
  useEffect(() => {
    if (!item) return
    lockScroll(true)
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => {
      lockScroll(false)
      window.removeEventListener('keydown', k)
    }
  }, [item, onClose])
  if (!item) return null
  return (
    <div className="lightbox" onClick={onClose} role="dialog" aria-label={item.title}>
      <img src={item.image_url} alt={`Certificate: ${item.title}`} />
      <p>{item.title} · {item.place}</p>
      <button className="lightbox-x" onClick={onClose} aria-label="Close">✕</button>
    </div>
  )
}

export default function Education() {
  const { data, loading, error } = useData(getEducation, [])
  const [open, setOpen] = useState(null)
  const degrees = data?.filter((d) => d.kind === 'education') || []
  const certs = data?.filter((d) => d.kind === 'certificate') || []
  const awards = data?.filter((d) => d.kind === 'award') || []
  return (
    <div className="page">
      <PageHead pageKey="education" />
      {loading && <Loading />}
      {error && <ErrorState error={error} />}
      <section className="section">
        <Reveal className="edu-grid" stagger={0.1}>
          {degrees.map((d) => (
            <article key={d.title} className="edu-card big" onMouseMove={tilt} onMouseLeave={untilt}>
              <span className="cert-year">{d.year}</span>
              <h3>{d.title}</h3>
              <p className="tl-co">{d.place}</p>
              <p>{d.description}</p>
            </article>
          ))}
        </Reveal>
      </section>
      {certs.length > 0 && (
        <section className="section">
          <div className="sec-head">
            <div className="sec-head-top">
              <p className="mono"><span className="pink">01</span> Courses & certificates</p>
              <span className="mono">{certs.length}</span>
            </div>
            <SplitText as="h2" text="Courses I finished" className="sec-title" />
          </div>
          <Reveal className="cert-grid" stagger={0.08}>
            {certs.map((d) => (
              <CertCard key={d.title} d={d} onOpen={setOpen} />
            ))}
          </Reveal>
        </section>
      )}
      {awards.length > 0 && (
        <section className="section">
          <div className="sec-head">
            <div className="sec-head-top">
              <p className="mono"><span className="pink">02</span> Competitions & exhibitions</p>
              <span className="mono">{awards.length}</span>
            </div>
            <SplitText as="h2" text="Out there" className="sec-title" />
          </div>
          <Reveal className="cert-grid" stagger={0.08}>
            {awards.map((d) => (
              <CertCard key={d.title} d={d} onOpen={setOpen} />
            ))}
          </Reveal>
        </section>
      )}
      <Lightbox item={open} onClose={() => setOpen(null)} />
      <NextLink to="/resume" eyebrow="Next ◖" title="Resume" />
    </div>
  )
}
