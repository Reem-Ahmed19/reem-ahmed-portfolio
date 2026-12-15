import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { PageHead, Loading, ErrorState, NextLink } from '../components/ui/bits'
import { Marquee } from '../components/ui/Marquee'
import { useData } from '../lib/useData'
import { getSkills, getProjects, getCategories } from '../lib/api'
import { Head, ToolBars, TagCloud, CtaBand } from '../components/sections/Sections'
import { Reveal } from '../components/ui/motion'

export default function Skills() {
  const { data, loading, error, reload } = useData(getSkills, [])
  const projects = useData(() => getProjects(), []).data
  const cats = useData(getCategories, []).data
  const langs = (data || []).filter((s) => /arabic|english|french|german|spanish/i.test(s.name))
  const LEVEL = { native: 5, 'very good': 4, 'b2': 4, 'b1+': 3, good: 3, b1: 3, a2: 2 }
  // tools used in each folder, from the projects themselves
  const byFolder = (cats || []).map((c) => {
    const counts = {}
    ;(projects || []).filter((x) => x.category_slug === c.slug).forEach((x) => (x.tools || []).forEach((t) => (counts[t] = (counts[t] || 0) + 1)))
    return { c, tools: Object.entries(counts).map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n) }
  })
  const ref = useRef()
  const groups = data
    ? Object.entries(data.reduce((acc, s) => ((acc[s.group_name] ||= []).push(s), acc), {}))
    : []

  // each group's skills pop in one after another as the card scrolls into view
  useGSAP(
    () => {
      gsap.utils.toArray('.sk-card').forEach((card) => {
        const items = card.querySelectorAll('.sk-item')
        if (!items.length) return
        gsap.from(items, {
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
        {loading && <Loading label="Loading skills" variant="cards" count={4} />}
        {error && <ErrorState error={error} onRetry={reload} />}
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
      <section className="section">
        <Head n="01" label="In real projects" title="Tools I actually used" />
        <p className="x-note">Counted from every project in this portfolio. Click a tool to see those projects.</p>
        <ToolBars projects={projects} />
      </section>

      <section className="section">
        <Head n="02" label="By folder" title="What each kind of work needs" />
        <div className="x-split">
          {byFolder.map(({ c, tools }) => (
            <Reveal key={c.slug} className="x-card" style={{ '--a': c.accent }}>
              <span className="mono pink">{c.subtitle}</span>
              <h3>{c.title}</h3>
              <TagCloud tags={tools} to={(t) => `/work?tool=${encodeURIComponent(t)}&cat=${c.slug}`} />
            </Reveal>
          ))}
        </div>
      </section>

      {langs.length > 0 && (
        <section className="section">
          <Head n="03" label="Languages" title="How I communicate" />
          <div className="x-lang">
            {langs.map((l) => {
              const lv = LEVEL[(l.level || '').toLowerCase()] || 3
              return (
                <Reveal key={l.name} className="x-lang-card">
                  <span className="x-lang-word" lang={/arabic/i.test(l.name) ? 'ar' : 'en'}>
                    {/arabic/i.test(l.name) ? 'العربية' : l.name}
                  </span>
                  <span className="mono pink">{l.name} · {l.level}</span>
                  <span className="x-meter" aria-hidden>
                    {[1, 2, 3, 4, 5].map((k) => <i key={k} className={k <= lv ? 'on' : ''} />)}
                  </span>
                </Reveal>
              )
            })}
          </div>
        </section>
      )}

      <CtaBand title="Need these skills on your team?" text="I’m open to internships and freelance projects." />
      <NextLink to="/experience" eyebrow="Next ◖" title="Experience" />
    </div>
  )
}
