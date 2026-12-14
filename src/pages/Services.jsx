import { useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { PageHead, Loading, ErrorState, NextLink } from '../components/ui/bits'
import { useData } from '../lib/useData'
import { getServices, getProjects, getCategories, getProfile } from '../lib/api'
import { Link } from 'react-router-dom'
import { Head, MiniProjects, CtaBand } from '../components/sections/Sections'
import { Reveal } from '../components/ui/motion'

// which projects prove each service (matched by folder or role words)
const PROOF = [
  [/research|ux/i, (p) => p.category_slug === 'ux-research' || /research/i.test(p.role || '')],
  [/ui|interface/i, (p) => p.category_slug === 'ui-design'],
  [/prototyp/i, (p) => /prototyp/i.test(p.role || '')],
  [/front|code|develop/i, (p) => p.category_slug === 'coding' || /front/i.test(p.role || '')],
  [/brand|logo|identity/i, (p) => p.category_slug === 'branding'],
]
const WAYS = [
  { t: 'Internship', d: 'Join your team as a design or front-end intern and learn by shipping.' },
  { t: 'Freelance project', d: 'A logo, an app design, a landing page, or a website built in React.' },
  { t: 'Collaboration', d: 'Student teams, hackathons, events and community projects.' },
]

export default function Services() {
  const { data, loading, error, reload } = useData(getServices, [])
  const projects = useData(() => getProjects(), []).data
  const cats = useData(getCategories, []).data
  const prof = useData(getProfile, []).data
  const proofFor = (title) => {
    const rule = PROOF.find(([re]) => re.test(title))
    return rule ? (projects || []).filter(rule[1]) : []
  }
  const [open, setOpen] = useState(0)
  const ref = useRef()

  // each service row sweeps in from the side as it enters
  useGSAP(
    () => {
      gsap.utils.toArray('.svc').forEach((el, i) => {
        gsap.from(el, {
          xPercent: i % 2 ? 8 : -8,
          opacity: 0,
          duration: 1.1,
          ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 92%' },
        })
      })
    },
    { scope: ref, dependencies: [data] },
  )

  return (
    <div className="page">
      <PageHead pageKey="services" />
      <section className="section" ref={ref}>
        {loading && <Loading label="Loading services" variant="list" count={5} />}
        {error && <ErrorState error={error} onRetry={reload} />}
        <ul className="svc-list">
          {data?.map((s, i) => {
            const on = open === i
            return (
              <li key={s.title} className={`svc ${on ? 'is-open' : ''}`}>
                <button className="svc-head" onClick={() => setOpen(on ? -1 : i)} aria-expanded={on}>
                  <span className="svc-n mono">0{i + 1}</span>
                  <span className="svc-t">{s.title}</span>
                  <span className="svc-x" aria-hidden>{on ? '×' : '+'}</span>
                </button>
                <div className="svc-body">
                  <div>
                    <p>{s.description}</p>
                    <ul className="tags">
                      {s.items?.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </section>
      {data && projects && (
        <section className="section">
          <Head n="01" label="Proof" title="Where you can see it" />
          <div className="x-proof">
            {data.map((sv, i) => {
              const list = proofFor(sv.title)
              if (!list.length) return null
              return (
                <div className="x-proof-row" key={sv.title}>
                  <div>
                    <span className="mono pink">0{i + 1}</span>
                    <h3>{sv.title}</h3>
                    <span className="mono">{list.length} {list.length === 1 ? 'project' : 'projects'}</span>
                  </div>
                  <MiniProjects projects={list} cats={cats} limit={3} />
                </div>
              )
            })}
          </div>
        </section>
      )}

      <section className="section">
        <Head n="02" label="Working together" title="Ways we can team up" />
        <ol className="x-steps">
          {WAYS.map((w) => (
            <li key={w.t}>
              <strong>{w.t}</strong>
              <span>{w.d}</span>
              <Link to="/contact" className="mono pink">Ask about it →</Link>
            </li>
          ))}
        </ol>
      </section>

      <CtaBand title="Got a project in mind?" text={prof?.availability} label="Start a project" />
      <NextLink to="/process" eyebrow="See how ◖" title="My process" />
    </div>
  )
}
