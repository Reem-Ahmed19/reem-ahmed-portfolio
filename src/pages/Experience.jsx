import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { PageHead, Loading, ErrorState, NextLink } from '../components/ui/bits'
import { useData } from '../lib/useData'
import { getExperience } from '../lib/api'

export default function Experience() {
  const { data, loading, error } = useData(getExperience, [])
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
        {loading && <Loading />}
        {error && <ErrorState error={error} />}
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
      <NextLink to="/education" eyebrow="Next ◖" title="Education" />
    </div>
  )
}
