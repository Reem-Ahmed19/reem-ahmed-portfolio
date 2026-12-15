import { useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { Cover } from '../ui/bits'
import { Counter, Reveal, SplitText, ScrollWords } from '../ui/motion'
import { Marquee } from '../ui/Marquee'
import './sections.css'

/*
 * Extra page sections. Everything here is built from the same Supabase data
 * the rest of the site uses, so edits in the dashboard show up here too.
 */

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const pad = (n) => String(n).padStart(2, '0')

/** Small numbered heading used by every extra section */
export function Head({ n, label, title }) {
  return (
    <div className="x-head">
      <p className="mono">
        <span className="pink">{n}</span> <span className="x-label">{label}</span>
      </p>
      {title && <SplitText as="h2" text={title} className="sec-title" />}
    </div>
  )
}

/** Big outlined numbers that count up: [{ n, suffix, label }] */
export function StatBand({ items }) {
  return (
    <Reveal className="x-stats" stagger={0.08}>
      {items.map((s) => (
        <div className="x-stat" key={s.label}>
          <strong>
            <Counter to={s.n} suffix={s.suffix || ''} />
          </strong>
          <span className="mono">{s.label}</span>
        </div>
      ))}
    </Reveal>
  )
}

/** One huge sentence that lights up word by word */
export function BigLine({ text, by }) {
  if (!text) return null
  return (
    <div className="x-bigline">
      <ScrollWords text={text} />
      {by && <p className="mono pink">◖ {by}</p>}
    </div>
  )
}

/** The four folders as CD sleeves with their project counts */
export function FolderTiles({ cats }) {
  if (!cats?.length) return null
  return (
    <Reveal className="x-folders" stagger={0.08}>
      {cats.map((c, i) => (
        <Link key={c.slug} to={`/folders/${c.slug}`} className="x-folder" style={{ '--a': c.accent || '#FF98A2' }} data-cursor="Open">
          <span className="x-disc" aria-hidden />
          <span className="mono">{pad(i + 1)} · {c.subtitle}</span>
          <strong>{c.title}</strong>
          <span className="x-count">
            {c.project_count} {c.project_count === 1 ? 'project' : 'projects'} →
          </span>
        </Link>
      ))}
    </Reveal>
  )
}

/** Two rows of project covers that slide in opposite directions as you scroll */
export function CoverDrift({ projects, cats }) {
  const ref = useRef()
  useGSAP(
    () => {
      if (!projects?.length || reduced()) return
      ref.current.querySelectorAll('.x-drift-row').forEach((row, i) => {
        gsap.fromTo(
          row,
          { xPercent: i % 2 ? -18 : 0 },
          {
            xPercent: i % 2 ? 0 : -18,
            ease: 'none',
            scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        )
      })
    },
    { scope: ref, dependencies: [projects?.length] },
  )
  if (!projects?.length) return null
  const accent = (p) => cats?.find((c) => c.slug === p.category_slug)?.accent
  const half = Math.ceil(projects.length / 2)
  const rows = [projects.slice(0, half), projects.slice(half)].filter((r) => r.length)
  return (
    <div className="x-drift" ref={ref}>
      {rows.map((row, r) => (
        <div className="x-drift-row" key={r}>
          {[...row, ...row].map((p, k) => (
            <Link key={p.slug + k} to={`/work/${p.slug}`} className="x-drift-card" data-cursor="View" tabIndex={k >= row.length ? -1 : 0} aria-hidden={k >= row.length || undefined}>
              <Cover project={p} index={k % row.length} accent={accent(p)} />
              <span className="x-drift-title">{p.title}</span>
            </Link>
          ))}
        </div>
      ))}
    </div>
  )
}

/** Horizontal bars: how many projects used each tool. Click a bar to filter the work page. */
export function ToolBars({ projects }) {
  const ref = useRef()
  const counts = {}
  ;(projects || []).forEach((p) => (p.tools || []).forEach((t) => (counts[t] = (counts[t] || 0) + 1)))
  const list = Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  const max = list[0]?.[1] || 1
  useGSAP(
    () => {
      if (!list.length || reduced()) return
      gsap.from(ref.current.querySelectorAll('.x-bar-fill'), {
        scaleX: 0,
        duration: 1.4,
        ease: 'expo.out',
        stagger: 0.07,
        scrollTrigger: { trigger: ref.current, start: 'top 80%' },
      })
    },
    { scope: ref, dependencies: [list.length] },
  )
  if (!list.length) return null
  return (
    <ul className="x-bars" ref={ref}>
      {list.map(([tool, n]) => (
        <li key={tool}>
          <Link to={`/work?tool=${encodeURIComponent(tool)}`} className="x-bar" data-cursor="Filter">
            <span className="x-bar-name">{tool}</span>
            <span className="x-bar-track">
              <span className="x-bar-fill" style={{ width: `${(n / max) * 100}%` }} />
            </span>
            <span className="x-bar-n mono">
              {n} {n === 1 ? 'project' : 'projects'}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** Years down the left (sticky), items on the right: [{ year, title, sub, to, img }] */
export function YearTrack({ items }) {
  if (!items?.length) return null
  const groups = []
  items.forEach((it) => {
    const g = groups.find((x) => x.year === it.year)
    g ? g.items.push(it) : groups.push({ year: it.year, items: [it] })
  })
  return (
    <div className="x-years">
      {groups.map((g) => (
        <section className="x-year" key={g.year}>
          <h3 className="x-year-n">{g.year}</h3>
          <Reveal className="x-year-items" stagger={0.06}>
            {g.items.map((it) => {
              const Tag = it.to ? Link : 'div'
              return (
                <Tag key={it.title + (it.sub || '')} to={it.to} className="x-year-item" data-cursor={it.to ? 'View' : undefined}>
                  {it.img && <img src={it.img} alt="" loading="lazy" />}
                  <div>
                    <strong>{it.title}</strong>
                    {it.sub && <span>{it.sub}</span>}
                  </div>
                  {it.tag && <em className="mono">{it.tag}</em>}
                </Tag>
              )
            })}
          </Reveal>
        </section>
      ))}
    </div>
  )
}

/** Cards that are "live right now", with a pulsing dot */
export function NowBoard({ items }) {
  if (!items?.length) return null
  return (
    <Reveal className="x-now" stagger={0.08}>
      {items.map((x) => (
        <div className="x-now-card" key={x.title + x.sub}>
          <span className="x-pulse" aria-hidden />
          <span className="mono pink">{x.since}</span>
          <strong>{x.title}</strong>
          <span>{x.sub}</span>
        </div>
      ))}
    </Reveal>
  )
}

/** A row of project cards: related work, proof for a service, etc. */
export function MiniProjects({ projects, cats, limit = 3 }) {
  if (!projects?.length) return null
  const accent = (p) => cats?.find((c) => c.slug === p.category_slug)?.accent
  return (
    <Reveal className="x-minis" stagger={0.08}>
      {projects.slice(0, limit).map((p, i) => (
        <Link key={p.slug} to={`/work/${p.slug}`} className="x-mini" data-cursor="View">
          <Cover project={p} index={i} accent={accent(p)} />
          <div>
            <strong>{p.title}</strong>
            <span className="mono">{p.year} · {p.role}</span>
          </div>
        </Link>
      ))}
    </Reveal>
  )
}

/** Clickable tool / tag cloud, sized by how often it appears */
export function TagCloud({ tags, to }) {
  if (!tags?.length) return null
  const max = Math.max(...tags.map((t) => t.n))
  return (
    <Reveal className="x-cloud" stagger={0.03}>
      {tags.map((t) => {
        const size = 1.5 + (t.n / max) * 2.6
        const Tag = to ? Link : 'span'
        return (
          <Tag key={t.name} to={to?.(t.name)} className="x-cloud-tag" style={{ fontSize: `clamp(1.2rem, ${(size * 2.3).toFixed(2)}vw, ${size}rem)` }}>
            {t.name}
            <sup className="mono">{t.n}</sup>
          </Tag>
        )
      })}
    </Reveal>
  )
}

/** Big pink band that sends people to the contact page */
export function CtaBand({ title = 'Let’s make something', text, to = '/contact', label = 'Get in touch' }) {
  return (
    <section className="x-cta">
      <Marquee items={['OPEN TO WORK', '◖', 'INTERNSHIPS', '◖', 'FREELANCE', '◖']} speed={30} />
      <div className="x-cta-in">
        <SplitText as="h2" text={title} className="x-cta-title" />
        {text && <p>{text}</p>}
        <Link to={to} className="btn x-cta-btn" data-cursor="Go">
          {label} →
        </Link>
      </div>
    </section>
  )
}
