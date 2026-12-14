import { useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { PageHead, Loading, ErrorState, NextLink } from '../components/ui/bits'
import { useData } from '../lib/useData'
import { getServices } from '../lib/api'

export default function Services() {
  const { data, loading, error } = useData(getServices, [])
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
        {loading && <Loading />}
        {error && <ErrorState error={error} />}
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
      <NextLink to="/process" eyebrow="See how ◖" title="My process" />
    </div>
  )
}
