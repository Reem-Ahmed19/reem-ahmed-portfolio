import { Link, useParams } from 'react-router-dom'
import { Cover, Loading, ErrorState, NextLink } from '../components/ui/bits'
import { SplitText, Reveal, Parallax, ClipReveal } from '../components/ui/motion'
import { useData } from '../lib/useData'
import { getProjectBySlug, getProjects, getCategories } from '../lib/api'
import NotFound from './NotFound'

/** ONE template for every project: /work/:slug */
export default function ProjectDetail() {
  const { slug } = useParams()
  const proj = useData(() => getProjectBySlug(slug), [slug])
  const all = useData(() => getProjects(), [])
  const cats = useData(getCategories, [])

  if (proj.loading) return <div className="page"><Loading label="Loading project" /></div>
  if (proj.error) return <div className="page"><ErrorState error={proj.error} /></div>
  if (!proj.data) return <NotFound what="project" />

  const p = proj.data
  const cat = cats.data?.find((c) => c.slug === p.category_slug)
  const list = all.data || []
  const i = list.findIndex((x) => x.slug === slug)
  const next = list.length > 1 ? list[(i + 1) % list.length] : null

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

      {next && <NextLink to={`/work/${next.slug}`} eyebrow="Next project ◖" title={next.title} />}
    </article>
  )
}
