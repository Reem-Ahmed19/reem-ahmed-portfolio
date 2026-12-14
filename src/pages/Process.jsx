import { useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { PageHead, Loading, ErrorState, NextLink } from '../components/ui/bits'
import { useData } from '../lib/useData'
import { getProcess, getProjects, getCategories } from '../lib/api'
import { Link } from 'react-router-dom'
import { Head, CtaBand } from '../components/sections/Sections'
import { Reveal } from '../components/ui/motion'
import { Cover } from '../components/ui/bits'

export default function Process() {
  const { data, loading, error, reload } = useData(getProcess, [])
  const projects = useData(() => getProjects({ featured: true }), []).data
  const cats = useData(getCategories, []).data
  const [pick, setPick] = useState(0)
  const ex = projects?.[pick]
  const walk = ex
    ? [
        ['Listen', 'The problem', ex.challenge],
        ['Map & sketch', 'What I did', ex.solution],
        ['Build & test', 'The result', ex.outcome],
      ].filter(([, , t]) => t)
    : []
  const ref = useRef()

  // desktop: section pins and the steps scroll sideways. phones: normal vertical list.
  useGSAP(
    () => {
      if (!data) return
      const mm = gsap.matchMedia()
      mm.add('(min-width: 821px) and (prefers-reduced-motion: no-preference)', () => {
        const track = ref.current.querySelector('.h-track')
        const dist = () => track.scrollWidth - window.innerWidth + 80
        gsap.to(track, {
          x: () => -dist(),
          ease: 'none',
          scrollTrigger: {
            trigger: ref.current,
            start: 'top top',
            end: () => `+=${dist()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        })
        gsap.to('.h-progress span', {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { trigger: ref.current, start: 'top top', end: () => `+=${dist()}`, scrub: true },
        })
      })
      return () => mm.revert()
    },
    { scope: ref, dependencies: [data] },
  )

  return (
    <div className="page">
      <PageHead pageKey="process" />
      {loading && <Loading label="Loading process" variant="cards" count={3} />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {data && (
        <section className="h-scroll" ref={ref}>
          <div className="h-progress" aria-hidden><span /></div>
          <ol className="h-track">
            {data.map((s) => (
              <li key={s.step} className="h-step">
                <span className="h-num">{String(s.step).padStart(2, '0')}</span>
                <h3>{s.title}</h3>
                <p>{s.description}</p>
              </li>
            ))}
            <li className="h-step h-end">
              <span className="mono pink">◖ Repeat</span>
              <h3>…and again.</h3>
            </li>
          </ol>
        </section>
      )}
      {ex && (
        <section className="section">
          <Head n="01" label="In practice" title="The process on a real project" />
          <div className="topics" role="tablist" aria-label="Pick a project">
            {projects.map((x, i) => (
              <button key={x.slug} className={`chip ${i === pick ? 'is-on' : ''}`} onClick={() => setPick(i)} role="tab" aria-selected={i === pick}>
                {x.title}
              </button>
            ))}
          </div>
          <div className="x-split" style={{ marginTop: 30 }}>
            <Reveal key={ex.slug}>
              <Link to={`/work/${ex.slug}`} className="x-mini" data-cursor="View">
                <Cover project={ex} index={pick} accent={cats?.find((c) => c.slug === ex.category_slug)?.accent} />
                <div>
                  <strong>{ex.title}</strong>
                  <span className="mono">{ex.year} · {ex.role}</span>
                </div>
              </Link>
            </Reveal>
            <div className="x-walk" key={ex.slug + '-w'}>
              {walk.map(([step, label, text], k) => (
                <Reveal className="x-walk-row" key={step} style={{ gridTemplateColumns: '70px 1fr' }}>
                  <span className="x-walk-n">0{k + 1}</span>
                  <div>
                    <p className="mono pink">{step} · {label}</p>
                    <p style={{ marginTop: 8 }}>{text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <CtaBand title="Ready to start?" text="Tell me about your idea and we’ll begin with step one: listening." label="Start a project" />
      <NextLink to="/contact" eyebrow="Ready? ◖" title="Start a project" />
    </div>
  )
}
