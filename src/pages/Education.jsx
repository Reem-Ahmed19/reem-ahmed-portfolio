import { useEffect, useState } from 'react'
import { PageHead, Loading, ErrorState, NextLink } from '../components/ui/bits'
import { Reveal, SplitText } from '../components/ui/motion'
import { useData } from '../lib/useData'
import { getEducation } from '../lib/api'
import { lockScroll } from '../lib/lenis'
import { Marquee } from '../components/ui/Marquee'
import { Head, YearTrack, CtaBand } from '../components/sections/Sections'

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
/** "2023 to May 2027 (expected)" -> how far through the degree we are today */
function degreeProgress(text) {
  const years = (text || '').match(/\d{4}/g)
  if (!years || years.length < 2) return null
  const m = (text.toLowerCase().match(/(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* \d{4}\s*(\(|$)/) || [])[1]
  const start = new Date(+years[0], 8, 1) // academic year starts in September
  const end = new Date(+years[years.length - 1], m ? MONTHS.indexOf(m) : 5, 30)
  const pct = Math.max(0, Math.min(100, ((Date.now() - start) / (end - start)) * 100))
  return { pct: Math.round(pct), start: years[0], end: years[years.length - 1], year: Math.min(4, Math.floor((Date.now() - start) / 31557600000) + 1) }
}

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
  const { data, loading, error, reload } = useData(getEducation, [])
  const [open, setOpen] = useState(null)
  const degrees = data?.filter((d) => d.kind === 'education') || []
  const certs = data?.filter((d) => d.kind === 'certificate') || []
  const awards = data?.filter((d) => d.kind === 'award') || []
  return (
    <div className="page">
      <PageHead pageKey="education" />
      {loading && <Loading label="Loading certificates" variant="cards" count={6} />}
      {error && <ErrorState error={error} onRetry={reload} />}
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
      {degrees[0] && degreeProgress(degrees[0].year) && (() => {
        const g = degreeProgress(degrees[0].year)
        return (
          <section className="section">
            <Head n="00" label="Degree progress" />
            <Reveal className="x-progress">
              <span className="x-big-pct">{g.pct}%</span>
              <p className="mono pink">Year {g.year} of 4 · graduating {g.end}</p>
              <div className="x-progress-track">
                <span className="x-progress-fill" style={{ width: `${g.pct}%` }} />
              </div>
              <div className="x-progress-marks">
                <span>Started {g.start}</span>
                <b>Today</b>
                <span>Graduation {g.end}</span>
              </div>
            </Reveal>
          </section>
        )
      })()}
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
      {certs.length + awards.length > 0 && (
        <section className="section">
          <Head n="03" label="Timeline" title="Learning, year by year" />
          <YearTrack
            items={[...certs, ...awards]
              .map((d) => ({
                year: ((d.year || '').match(/\d{4}/g) || ['']).slice(-1)[0],
                title: d.title,
                sub: d.place,
                img: d.image_url,
                tag: d.kind === 'award' ? 'Award' : 'Course',
              }))
              .sort((a, b) => b.year.localeCompare(a.year))}
          />
        </section>
      )}
      {data && (
        <section className="section-wide">
          <Marquee items={[...new Set(data.map((d) => (d.place || '').split('·').slice(-1)[0].trim()))].flatMap((x) => [x, '◖'])} speed={50} />
        </section>
      )}
      <Lightbox item={open} onClose={() => setOpen(null)} />
      <CtaBand title="Always learning" text="Got a course, challenge or project I should try next? Tell me." label="Send me a message" />
      <NextLink to="/resume" eyebrow="Next ◖" title="Resume" />
    </div>
  )
}
