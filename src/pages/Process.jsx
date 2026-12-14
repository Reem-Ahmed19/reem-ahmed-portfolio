import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { PageHead, Loading, ErrorState, NextLink } from '../components/ui/bits'
import { useData } from '../lib/useData'
import { getProcess } from '../lib/api'

export default function Process() {
  const { data, loading, error } = useData(getProcess, [])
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
      {loading && <Loading />}
      {error && <ErrorState error={error} />}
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
      <NextLink to="/contact" eyebrow="Ready? ◖" title="Start a project" />
    </div>
  )
}
