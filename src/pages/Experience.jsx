import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { PageHead, Loading, ErrorState, NextLink } from '../components/ui/bits'
import { useData } from '../lib/useData'
import { getExperience, getEducation, getProfile } from '../lib/api'
import { Link } from 'react-router-dom'
import { Head, StatBand, NowBoard, BigLine, CtaBand } from '../components/sections/Sections'
import { Reveal } from '../components/ui/motion'

export default function Experience() {
  const { data, loading, error, reload } = useData(getExperience, [])
  const edu = useData(getEducation, []).data
  const p = useData(getProfile, []).data
  const degree = edu?.find((x) => x.kind === 'education')
  const live = data?.filter((x) => /now|present/i.test(x.end_date || '')) || []
  const orgs = new Set((data || []).map((x) => (x.company || '').split('·')[0].trim())).size
  const firstYear = data?.length ? Math.min(...data.map((x) => +(String(x.start_date).match(/\d{4}/) || [9999])[0])) : 0
  const years = firstYear && firstYear < 9999 ? new Date().getFullYear() - firstYear : 0
  const ref = useRef()

  // the timeline line draws itself as you scroll; each dot lights up when passed
  useGSAP(
    () => {
      if (!data) return
      gsap.fromTo(
        '.tl-line-fill',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: '.timeline', start: 'top 70%', end: 'bottom 60%', scrub: true },
        },
      )
      gsap.utils.toArray('.tl-item').forEach((el) => {
        gsap.from(el.querySelector('.tl-card'), {
          y: 60,
          opacity: 0,
          duration: 1,
          ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 85%' },
        })
        gsap.to(el, {
          scrollTrigger: { trigger: el, start: 'top 65%', toggleClass: 'is-lit' },
        })
      })
    },
    { scope: ref, dependencies: [data] },
  )

  return (
    <div className="page">
      <PageHead pageKey="experience" />
      <section className="section" ref={ref}>
        {loading && <Loading label="Loading experience" variant="list" count={3} />}
        {error && <ErrorState error={error} onRetry={reload} />}
        {data && (
          <ol className="timeline">
            <span className="tl-line" aria-hidden>
              <span className="tl-line-fill" />
            </span>
            {data.map((x) => (
              <li className="tl-item" key={x.role + x.company}>
                <span className="tl-dot" aria-hidden />
                <div className="tl-card">
                  <p className="mono pink">
                    {x.start_date} to {x.end_date}
                  </p>
                  <h3>{x.role}</h3>
                  <p className="tl-co">{x.company}</p>
                  <p>{x.description}</p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
      {data && (
        <section className="section">
          <Head n="01" label="At a glance" />
          <StatBand
            items={[
              { n: data.length, label: 'Roles' },
              { n: orgs, label: 'Teams & clubs' },
              { n: live.length, label: 'Still active today' },
              { n: years, suffix: '+', label: years === 1 ? 'Year leading teams' : 'Years leading teams' },
            ]}
          />
        </section>
      )}

      {live.length > 0 && (
        <section className="section">
          <Head n="02" label="Right now" title="Live at the moment" />
          <NowBoard items={live.map((x) => ({ since: `Since ${x.start_date}`, title: x.role, sub: x.company }))} />
        </section>
      )}

      <section className="section">
        <BigLine text={p?.tagline} by="How I bring design into every role" />
      </section>

      {degree && (
        <section className="section">
          <Head n="03" label="Alongside" title="All while studying" />
          <Reveal className="x-card x-split">
            <div>
              <span className="mono pink">{degree.year}</span>
              <h3>{degree.title}</h3>
              <p>{degree.place}</p>
            </div>
            <div>
              <p>{degree.description}</p>
              <p style={{ marginTop: 20 }}>
                <Link to="/education" className="btn">See education →</Link>
              </p>
            </div>
          </Reveal>
        </section>
      )}

      <CtaBand title="Let’s build a team thing" text="I bring design, organisation and people skills to every project." />
      <NextLink to="/education" eyebrow="Next ◖" title="Education" />
    </div>
  )
}
