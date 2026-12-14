import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { PageHead, ProjectCard, Loading, ErrorState, Empty, NextLink } from '../components/ui/bits'
import { useData } from '../lib/useData'
import { getProjects, getCategories, getTools } from '../lib/api'
import { StatusPill } from '../components/ui/Skeleton'
import { Head, StatBand, TagCloud, YearTrack, CoverDrift, CtaBand } from '../components/sections/Sections'

function useDebounced(value, ms = 300) {
  const [v, setV] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms)
    return () => clearTimeout(id)
  }, [value, ms])
  return v
}

export default function Work() {
  // filters live in the URL, e.g. /work?q=react&cat=web-apps, shareable + back-button friendly
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState(params.get('q') || '')
  const cat = params.get('cat') || 'all'
  const tool = params.get('tool') || 'all'
  const sort = params.get('sort') || 'default'
  const search = useDebounced(q)

  const set = (key, value) => {
    const next = new URLSearchParams(params)
    if (!value || value === 'all' || value === 'default') next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }
  useEffect(() => set('q', search), [search]) // eslint-disable-line react-hooks/exhaustive-deps

  const cats = useData(getCategories, [])
  const tools = useData(getTools, [])
  const res = useData(() => getProjects({ search, category: cat, tool, sort }), [search, cat, tool, sort])
  const allP = useData(() => getProjects(), []).data
  const toolTags = useMemo(() => {
    const c = {}
    ;(allP || []).forEach((p) => (p.tools || []).forEach((t) => (c[t] = (c[t] || 0) + 1)))
    return Object.entries(c).map(([name, n]) => ({ name, n })).sort((a, b) => a.name.localeCompare(b.name))
  }, [allP])
  const accent = useMemo(() => Object.fromEntries((cats.data || []).map((c) => [c.slug, c.accent])), [cats.data])

  // animate the results in whenever they change
  const grid = useRef()
  useGSAP(
    () => {
      if (!res.data?.length) return
      gsap.from('.pcard', { y: 40, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.06 })
    },
    { scope: grid, dependencies: [res.data] },
  )

  const active = (search ? 1 : 0) + (cat !== 'all') + (tool !== 'all')

  return (
    <div className="page">
      <PageHead pageKey="work" />

      <section className="filters" aria-label="Search and filter projects">
        <label className="search">
          <span className="mono">Search</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Project, tool or role…"
            aria-label="Search projects"
          />
          {q && (
            <button className="search-clear" onClick={() => setQ('')} aria-label="Clear search">
              ✕
            </button>
          )}
        </label>

        <div className="chips" role="group" aria-label="Filter by category">
          <button className={`chip ${cat === 'all' ? 'is-on' : ''}`} onClick={() => set('cat', 'all')}>
            All
          </button>
          {cats.data?.map((c) => (
            <button key={c.slug} className={`chip ${cat === c.slug ? 'is-on' : ''}`} onClick={() => set('cat', c.slug)}>
              {c.title}
              <small>{c.project_count}</small>
            </button>
          ))}
        </div>

        <div className="selects">
          <label>
            <span className="mono">Tool</span>
            <select value={tool} onChange={(e) => set('tool', e.target.value)}>
              <option value="all">All tools</option>
              {tools.data?.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="mono">Sort</span>
            <select value={sort} onChange={(e) => set('sort', e.target.value)}>
              <option value="default">Curated</option>
              <option value="new">Newest</option>
              <option value="old">Oldest</option>
              <option value="az">A → Z</option>
            </select>
          </label>
          {active > 0 && (
            <button
              className="chip"
              onClick={() => {
                setQ('')
                setParams({}, { replace: true })
              }}
            >
              Reset ({active})
            </button>
          )}
        </div>
        <p className="mono result-count" aria-live="polite">
          {res.loading ? 'Searching…' : `${res.data?.length ?? 0} project${res.data?.length === 1 ? '' : 's'}`}
        </p>
      </section>

      <section className="section" ref={grid}>
        {res.error && <ErrorState error={res.error} onRetry={res.reload} />}
        {res.loading && !res.data && <Loading label="Loading projects" variant="cards" count={6} />}
        {res.refreshing && (
          <div className="refresh-pill">
            <StatusPill tone={res.slow ? 'amber' : 'pink'}>{res.slow ? 'Slow connection, updating…' : 'Updating results'}</StatusPill>
          </div>
        )}
        {res.data?.length === 0 && !res.refreshing && <Empty>No disc matches “{search || 'that filter'}”. Try another word.</Empty>}
        {res.data?.length > 0 && (
          <div className={`grid ${res.refreshing ? 'is-refreshing' : ''}`}>
            {res.data.map((p, i) => (
              <ProjectCard key={p.slug} project={p} index={i} accent={accent[p.category_slug]} />
            ))}
          </div>
        )}
      </section>
      {allP && (
        <>
          <section className="section">
            <Head n="01" label="The collection" />
            <StatBand
              items={[
                { n: allP.length, label: 'Projects' },
                { n: cats.data?.length || 0, label: 'Folders' },
                { n: toolTags.length, label: 'Tools used' },
                { n: allP.filter((p) => p.video_url).length, label: 'Screen recordings' },
              ]}
            />
          </section>

          <section className="section-wide">
            <div className="section" style={{ paddingBottom: 30 }}>
              <Head n="02" label="Featured" title="Start with these" />
            </div>
            <CoverDrift projects={allP.filter((p) => p.featured)} cats={cats.data} />
          </section>

          <section className="section">
            <Head n="03" label="Toolbox" title="Browse by tool" />
            <TagCloud tags={toolTags} to={(t) => `/work?tool=${encodeURIComponent(t)}`} />
          </section>

          <section className="section">
            <Head n="04" label="Timeline" title="Year by year" />
            <YearTrack
              items={[...allP]
                .sort((a, b) => b.year - a.year || a.sort - b.sort)
                .map((p) => ({
                  year: String(p.year),
                  title: p.title,
                  sub: p.role,
                  img: p.cover_url,
                  to: `/work/${p.slug}`,
                  tag: cats.data?.find((c) => c.slug === p.category_slug)?.title,
                }))}
            />
          </section>
          <CtaBand title="Like what you see?" text="I’m open to internships and freelance projects." />
        </>
      )}
      <NextLink to="/folders" eyebrow="Browse by category ◖" title="Folders" />
    </div>
  )
}
