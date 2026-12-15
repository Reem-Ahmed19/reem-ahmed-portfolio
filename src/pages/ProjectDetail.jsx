import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Cover, Loading, ErrorState } from '../components/ui/bits'
import { SplitText, Reveal } from '../components/ui/motion'
import { useData } from '../lib/useData'
import { useTitle } from '../lib/useTitle'
import { getProjectBySlug, getProjects, getCategories } from '../lib/api'
import NotFound from './NotFound'
import { Head, MiniProjects } from '../components/sections/Sections'
import { ChapterRail, CaseArt, Story, GrowingVideo, FilmStrip, Lightbox, Result } from '../components/project/ProjectParts'
import '../components/project/project.css'

const pad = (n) => String(n).padStart(2, '0')

/** ONE template for every project: /work/:slug, laid out like a CD's liner notes */
export default function ProjectDetail() {
  const { slug } = useParams()
  const proj = useData(() => getProjectBySlug(slug), [slug])
  const all = useData(() => getProjects(), [])
  const cats = useData(getCategories, [])
  const [lb, setLb] = useState(null)
  useTitle(proj.loading ? 'Loading project' : proj.data ? proj.data.title : 'Project not found', proj.data?.summary)

  const p = proj.data
  const chapters = useMemo(() => {
    if (!p) return []
    return [
      { id: 'pj-intro', label: 'Intro' },
      { id: 'pj-brief', label: 'Brief' },
      (p.challenge || p.solution) && { id: 'pj-story', label: 'Story' },
      p.video_url && { id: 'pj-film', label: 'In motion' },
      p.gallery?.length > 0 && { id: 'pj-screens', label: 'Screens' },
      p.outcome && { id: 'pj-result', label: 'Result' },
      p.tools?.length > 0 && { id: 'pj-tools', label: 'Tools' },
    ].filter(Boolean)
  }, [p])

  if (proj.loading) return <div className="page"><div className="section"><Loading label="Loading project" variant="split" /></div></div>
  if (proj.error) return <div className="page"><div className="section"><ErrorState error={proj.error} onRetry={proj.reload} /></div></div>
  if (!p) return <NotFound what="project" />

  const cat = cats.data?.find((c) => c.slug === p.category_slug)
  const accent = cat?.accent || '#FF98A2'
  const list = all.data || []
  const i = list.findIndex((x) => x.slug === slug)
  const next = list.length > 1 ? list[(i + 1) % list.length] : null
  const prev = list.length > 1 ? list[(i - 1 + list.length) % list.length] : null
  const related = list.filter((x) => x.category_slug === p.category_slug && x.slug !== p.slug)
  const gallery = p.gallery || []
  const story = [
    { label: 'The challenge', text: p.challenge },
    { label: 'What I did', text: p.solution },
  ].filter((s) => s.text)

  const facts = [
    { k: 'Year', v: p.year },
    { k: 'Folder', v: cat?.title },
    { k: 'Screens', v: gallery.length || null },
    { k: 'Tools', v: p.tools?.length || null },
  ].filter((f) => f.v)

  return (
    <article className="page pj" style={{ '--a': accent }}>
      <ChapterRail chapters={chapters} />

      {/* ── 01 intro: title, liner-note spec sheet and the jewel case ── */}
      <header className="pj-hero" id="pj-intro">
        <div className="pj-hero-text">
          <Link to={cat ? `/folders/${cat.slug}` : '/work'} className="mono pink back">
            ← {cat ? cat.title : 'All work'}
          </Link>
          <p className="pj-track mono">
            Track {pad(Math.max(i, 0) + 1)} / {pad(list.length || 1)} <span>·</span> {cat?.subtitle || cat?.title || 'Project'}
          </p>
          <SplitText as="h1" text={p.title} className="pj-title" immediate delay={0.4} />
          <Reveal y={20} delay={0.7}>
            <p className="pj-summary">{p.summary}</p>
          </Reveal>
          <Reveal className="pj-specs" stagger={0.07} delay={0.85} y={16}>
            <div>
              <span className="mono">Role</span>
              <strong>{p.role || 'Designer'}</strong>
            </div>
            <div>
              <span className="mono">Year</span>
              <strong>{p.year}</strong>
            </div>
            <div className="wide">
              <span className="mono">Made with</span>
              <span className="pj-chips">
                {p.tools?.map((t) => (
                  <Link key={t} to={`/work?tool=${encodeURIComponent(t)}`}>{t}</Link>
                ))}
              </span>
            </div>
          </Reveal>
          <div className="pj-hero-ctas">
            {p.link && (
              <a href={p.link} target="_blank" rel="noreferrer" className="btn btn-pink">
                Visit the live project ↗
              </a>
            )}
            {gallery.length > 0 && (
              <button className="btn" onClick={() => setLb(0)}>
                View all {gallery.length} screens
              </button>
            )}
          </div>
        </div>
        <CaseArt project={p} index={Math.max(i, 0)} accent={accent} />
        <span className="pj-hero-scroll mono" aria-hidden>
          Scroll to read the case study ↓
        </span>
      </header>

      {/* ── 02 brief: the essentials in numbers ── */}
      <section className="section pj-brief" id="pj-brief">
        <Head n="01" label="Brief" title="The project at a glance" />
        <Reveal className="pj-facts" stagger={0.08} y={30}>
          {facts.map((f) => (
            <div className="pj-fact" key={f.k}>
              <strong>{f.v}</strong>
              <span className="mono">{f.k}</span>
            </div>
          ))}
        </Reveal>
      </section>

      {/* ── 03 story: challenge → what I did ── */}
      {story.length > 0 && (
        <section className="section pj-story-wrap" id="pj-story">
          <Head n="02" label="Story" title="From problem to design" />
          <Story items={story} />
        </section>
      )}

      {/* ── 04 the screen recording grows into view ── */}
      {p.video_url && (
        <section className="section-wide pj-film" id="pj-film">
          <GrowingVideo src={p.video_url} poster={p.cover_url} title={p.title} />
        </section>
      )}

      {/* ── 05 screens: horizontal film strip ── */}
      {gallery.length > 0 && (
        <section className="pj-screens" id="pj-screens">
          <FilmStrip images={gallery} title={p.title} onOpen={setLb} />
        </section>
      )}

      {/* ── 06 result ── */}
      {p.outcome && (
        <section className="section pj-result-wrap" id="pj-result">
          <Head n="03" label="Result" title="Where it ended up" />
          <Result text={p.outcome} />
          {p.link && (
            <a href={p.link} target="_blank" rel="noreferrer" className="btn btn-pink pj-result-cta">
              See it live ↗
            </a>
          )}
        </section>
      )}

      {/* ── 07 tools ── */}
      {p.tools?.length > 0 && (
        <section className="section" id="pj-tools">
          <Head n="04" label="Made with" title="Tools on this project" />
          <p className="x-note x-tools-note">Click a tool to see every project I made with it.</p>
          <Reveal className="x-tools" stagger={0.06} y={24}>
            {p.tools.map((t, k) => {
              const n = list.filter((x) => x.tools?.includes(t)).length
              return (
                <Link key={t} to={`/work?tool=${encodeURIComponent(t)}`} className="x-tool" data-cursor="Filter">
                  <span className="x-tool-i mono">{pad(k + 1)}</span>
                  <strong className="x-tool-name">{t}</strong>
                  <span className="x-tool-count mono">
                    {n} {n === 1 ? 'project' : 'projects'}
                  </span>
                  <span className="x-tool-go" aria-hidden>→</span>
                </Link>
              )
            })}
          </Reveal>
        </section>
      )}

      {related.length > 0 && (
        <section className="section">
          <Head n="◖" label={`More in ${cat?.title || 'this folder'}`} title="From the same folder" />
          <MiniProjects projects={related} cats={cats.data} limit={3} />
        </section>
      )}

      {/* ── next track ── */}
      {next && (
        <section className="section pj-next-wrap">
          <Link to={`/work/${next.slug}`} className="pj-next" data-cursor="Play">
            <span className="pj-next-k mono">Next track ◖ {pad(((i + 1) % list.length) + 1)}</span>
            <strong className="pj-next-t">{next.title}</strong>
            <span className="pj-next-s">{next.summary}</span>
            <span className="pj-next-art" aria-hidden>
              <Cover project={next} index={(i + 1) % list.length} accent={cats.data?.find((c) => c.slug === next.category_slug)?.accent} />
            </span>
          </Link>
          {prev && (
            <Link to={`/work/${prev.slug}`} className="pj-prev mono">
              ← Previous: {prev.title}
            </Link>
          )}
        </section>
      )}

      <Lightbox images={gallery} index={lb} title={p.title} onClose={() => setLb(null)} onMove={setLb} />
    </article>
  )
}
