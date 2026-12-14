import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { PageHead, Loading, ErrorState, NextLink } from '../components/ui/bits'
import { Marquee } from '../components/ui/Marquee'
import { useData } from '../lib/useData'
import { getSkills } from '../lib/api'

export default function Skills() {
  const { data, loading, error } = useData(getSkills, [])
  const ref = useRef()
  const groups = data
    ? Object.entries(data.reduce((acc, s) => ((acc[s.group_name] ||= []).push(s), acc), {}))
    : []

  // each group's skills pop in one after another as the card scrolls into view
  useGSAP(
    () => {
      gsap.utils.toArray('.sk-card').forEach((card) => {
        gsap.from(card.querySelectorAll('.sk-item'), {
          y: 24,
          opacity: 0,
          scale: 0.9,
          duration: 0.6,
          ease: 'back.out(1.6)',
          stagger: 0.06,
          scrollTrigger: { trigger: card, start: 'top 85%' },
        })
      })
    },
    { scope: ref, dependencies: [data] },
  )

  return (
    <div className="page">
      <PageHead pageKey="skills" />
      {data && <Marquee items={data.flatMap((s) => [s.name, '◖'])} speed={45} />}
      <section className="section sk-grid" ref={ref}>
        {loading && <Loading />}
        {error && <ErrorState error={error} />}
        {groups.map(([group, list], gi) => (
          <article className="sk-card" key={group}>
            <header>
              <span className="pink">0{gi + 1}</span>
              <h2>{group}</h2>
              <span className="sk-count">{list.length}</span>
            </header>
            <ul>
              {list.map((s) => (
                <li key={s.name} className="sk-item">
                  <span>{s.name}</span>
                  {s.level && <em>{s.level}</em>}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>
      <NextLink to="/experience" eyebrow="Next ◖" title="Experience" />
    </div>
  )
}
