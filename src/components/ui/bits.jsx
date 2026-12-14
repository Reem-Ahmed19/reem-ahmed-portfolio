import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SplitText, Reveal } from './motion'
import { useData } from '../../lib/useData'
import { getPage } from '../../lib/api'
import { Breadcrumb, SubNav } from '../layout/SubNav'
import { Script, toScript } from './Script'
import { LoadingState, ErrorCard } from './Skeleton'

/** Page heading: eyebrow, huge split title and intro, content from the `pages` table */
export function PageHead({ pageKey, children, fallbackTitle = '' }) {
  const { data } = useData(() => getPage(pageKey), [pageKey])
  return (
    <>
    <header className="page-head">
      <Breadcrumb />
      <p className="mono pink eyebrow">◖ {data?.eyebrow ?? ' '}</p>
      <div className="has-script">
        {data ? (
          <SplitText as="h1" text={data.title} className="page-title" immediate delay={0.55} />
        ) : (
          <h1 className="page-title ghost" aria-busy="true">
            {fallbackTitle || <span className="sk sk-line sk-title" />}
          </h1>
        )}
        {data && <Script text={data.script || toScript(data.title)} immediate delay={1.1} className="script-title" />}
      </div>
      {data?.intro && (
        <Reveal delay={0.8} y={20}>
          <p className="page-intro">{data.intro}</p>
        </Reveal>
      )}
      {children}
    </header>
    <SubNav />
    </>
  )
}

/**
 * Project cover. Uses cover_url when you add one, otherwise draws a
 * generative "CD sleeve" so the site never shows a broken image.
 */
export function Cover({ project, index = 0, accent = '#FF98A2', className = '' }) {
  const [broken, setBroken] = useState(false)
  if (project?.cover_url && !broken) {
    return (
      <div className={`cover ${className}`}>
        <img src={project.cover_url} alt={project.title} loading="lazy" onError={() => setBroken(true)} />
      </div>
    )
  }
  const seed = [...(project?.slug || 'x')].reduce((a, c) => a + c.charCodeAt(0), 0)
  return (
    <div
      className={`cover cover-gen ${className}`}
      style={{
        '--a': accent,
        '--x': `${20 + (seed % 60)}%`,
        '--y': `${25 + ((seed * 7) % 50)}%`,
        '--r': `${(seed * 13) % 360}deg`,
      }}
      role="img"
      aria-label={project?.title}
    >
      <span className="cover-rings" />
      <span className="cover-num">{String(index + 1).padStart(2, '0')}</span>
      <span className="cover-title">{project?.title}</span>
    </div>
  )
}

export function ProjectCard({ project, index, accent }) {
  return (
    <Link to={`/work/${project.slug}`} className="pcard" data-cursor="View">
      <div className="pcard-media">
        <Cover project={project} index={index} accent={accent} />
      </div>
      <div className="pcard-meta">
        <h3>{project.title}</h3>
        <span className="mono">{project.year}</span>
      </div>
      <p className="pcard-sum">{project.summary}</p>
      <ul className="tags">
        {project.tools?.slice(0, 3).map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </Link>
  )
}

/** Loading placeholder shaped like the content: variant = cards | list | split | text | page */
export function Loading({ label = 'Loading', variant = 'text', count, slow }) {
  return <LoadingState label={label} variant={variant} count={count} slow={slow} />
}

/** Connection issue / error card. Pass onRetry (useData's reload) to show a Retry button. */
export function ErrorState({ error, onRetry }) {
  return <ErrorCard error={error} onRetry={onRetry} />
}

export function Empty({ children }) {
  return (
    <div className="state">
      <span className="state-disc" />
      <span className="mono">{children}</span>
    </div>
  )
}

/** Numbered section heading used on the home page: 02, Selected work */
export function SecHead({ n, label, title, link }) {
  return (
    <div className="sec-head">
      <div className="sec-head-top">
        <p className="mono">
          <span className="pink">{n}</span> <span className="sec-label">{label}</span>
        </p>
        {link && (
          <Link to={link.to} className="sec-link mono">
            {link.label} →
          </Link>
        )}
      </div>
      {title && <SplitText as="h2" text={title} className="sec-title" />}
    </div>
  )
}

export function NextLink({ to, eyebrow, title }) {
  return (
    <Link to={to} className="next-link" data-cursor="Go">
      <span className="mono pink">{eyebrow}</span>
      <span className="next-title">{title} →</span>
    </Link>
  )
}
