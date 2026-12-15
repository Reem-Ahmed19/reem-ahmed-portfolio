import { Link, useParams } from 'react-router-dom'
import { Cover, Loading, ErrorState, NextLink } from '../components/ui/bits'
import { SplitText, Reveal, Parallax, ClipReveal } from '../components/ui/motion'
import { useData } from '../lib/useData'
import { useTitle } from '../lib/useTitle'
import { getProjectBySlug, getProjects, getCategories } from '../lib/api'
import NotFound from './NotFound'
import { Head, MiniProjects } from '../components/sections/Sections'

/** ONE template for every project: /work/:slug */
export default function ProjectDetail() {
  const { slug } = useParams()
  const proj = useData(() => getProjectBySlug(slug), [slug])
  const all = useData(() => getProjects(), [])
  const cats = useData(getCategories, [])
  useTitle(proj.loading ? 'Loading project' : proj.data ? proj.data.title : 'Project not found', proj.data?.summary)

  if (proj.loading) return <div className="page"><div className="section"><Loading label="Loading project" variant="split" /></div></div>
  if (proj.error) return <div className="page"><div className="section"><ErrorState error={proj.error} onRetry={proj.reload} /></div></div>
  if (!proj.data) return <NotFound what="project" />

  const p = proj.data
  const cat = cats.data?.find((c) => c.slug === p.category_slug)
  const list = all.data || []
  const i = list.findIndex((x) => x.slug === slug)
  const next = list.length > 1 ? list[(i + 1) % list.length] : null
  const prev = list.length > 1 ? list[(i - 1 + list.length) % list.length] : null
  const related = list.filter((x) => x.category_slug === p.category_slug && x.slug !== p.slug)
  const sameTools = list.filter((x) => x.slug !== p.slug && x.category_slug !== p.category_slug && (x.tools || []).some((t) => p.tools?.includes(t)))

  const story = [
    ['The challenge', p.challenge],
    ['What I did', p.solution],
    ['The result', p.outcome],
  ].filter(([, v]) => v)

  return (
    <article className="page proj" style={{ '--a': cat?.accent || '#FF98A2' }}>
      <header className="proj-head">
        <Link to={cat ? `/folders/${cat.slug}` : '/work'} className="mono pink back">
          ← {cat ? cat.title : 'All work'}
        </Link>
        <SplitText as="h1" text={p.title} className="page-title" immediate delay={0.5} />
        <Reveal y={20} delay={0.75}>
          <p className="page-intro">{p.summary}</p>
        </Reveal>
        <Reveal className="proj-meta" stagger={0.06} delay={0.9}>
          <div><span className="mono">Year</span><strong>{p.year}</strong></div>
          <div><span className="mono">Role</span><strong>{p.role}</strong></div>
          <div><span className="mono">Folder</span><strong>{cat?.title || 'None'}</strong></div>
          <div><span className="mono">Tools</span><strong>{p.tools?.join(', ')}</strong></div>
        </Reveal>
      </header>

      {p.video_url ? (
        // screen recording of the project, framed like a window
        <ClipReveal className="proj-video">
          <div className="pv-bar" aria-hidden>
            <i /><i /><i />
            <span>{p.title}</span>
          </div>
          <video src={p.video_url} poster={p.cover_url || undefined} autoPlay muted loop playsInline preload="metadata" aria-label={`Screen recording of ${p.title}`} />
        </ClipReveal>
      ) : (
        <ClipReveal className="proj-cover">
          <Parallax speed={0.12}>
            <Cover project={p} index={Math.max(i, 0)} accent={cat?.accent} className="big" />
          </Parallax>
        </ClipReveal>
      )}

      <section className="section proj-story">
        {story.map(([label, text], k) => (
          <div className="story-row" key={label}>
            <p className="mono pink story-label">0{k + 1} · {label}</p>
            <Reveal>
              <p className="story-text">{text}</p>
            </Reveal>
          </div>
        ))}
      </section>

      {p.gallery?.length > 0 && (
        <section className="section gallery">
          {p.gallery.map((src, k) => (
            <ClipReveal key={src} className={`gal-item ${k % 3 === 0 ? 'wide' : ''}`}>
              <img src={src} alt={`${p.title}, image ${k + 1}`} loading="lazy" />
            </ClipReveal>
          ))}
        </section>
      )}

      {p.link && (
        <section className="section center">
          <a href={p.link} target="_blank" rel="noreferrer" className="btn btn-pink">
            Visit the live project ↗
          </a>
        </section>
      )}

      {p.tools?.length > 0 && (
        <section className="section">
          <Head n="◖" label="Made with" title="Tools on this project" />
          <p className="x-note x-tools-note">Click a tool to see every project I made with it.</p>
          <Reveal className="x-tools" stagger={0.06} y={24}>
            {p.tools.map((t, i) => {
              const n = list.filter((x) => x.tools?.includes(t)).length
              return (
                <Link key={t} to={`/work?tool=${encodeURIComponent(t)}`} className="x-tool" data-cursor="Filter">
                  <span className="x-tool-i mono">{String(i + 1).padStart(2, '0')}</span>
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

      {sameTools.length > 0 && (
        <section className="section">
          <Head n="◖" label="Same tools, different folder" title="You might also like" />
          <MiniProjects projects={sameTools} cats={cats.data} limit={3} />
        </section>
      )}

      {prev && next && (
        <section className="section">
          <nav className="x-pair" aria-label="Other projects">
            <Link to={`/work/${prev.slug}`} data-cursor="Prev">
              <span className="mono">← Previous</span>
              <strong>{prev.title}</strong>
            </Link>
            <Link to={`/work/${next.slug}`} data-cursor="Next">
              <span className="mono">Next →</span>
              <strong>{next.title}</strong>
            </Link>
          </nav>
        </section>
      )}

      {next && <NextLink to={`/work/${next.slug}`} eyebrow="Next project ◖" title={next.title} />}
    </article>
  )
}
