import { useRef } from 'react'
import { useParams } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { emptyFolder, addDrops, syncFolder, reducedMotion } from '../components/folder/folderScroll'
import { ProjectCard, Loading, ErrorState, Empty, NextLink } from '../components/ui/bits'
import { SplitText, Reveal } from '../components/ui/motion'
import { Breadcrumb } from '../components/layout/SubNav'
import { Folder } from '../components/folder/Folder'
import { Script } from '../components/ui/Script'
import { useData } from '../lib/useData'
import { useTitle } from '../lib/useTitle'
import { getCategoryBySlug, getProjects, getCategories } from '../lib/api'
import NotFound from './NotFound'

/** ONE template for every category: /folders/:slug */
export default function FolderDetail() {
  const { slug } = useParams()
  const cat = useData(() => getCategoryBySlug(slug), [slug])
  const projects = useData(() => getProjects({ category: slug }), [slug])
  const all = useData(getCategories, [])
  useTitle(cat.loading ? 'Loading folder' : cat.data ? `${cat.data.title.length > 2 && cat.data.title === cat.data.title.toUpperCase() ? cat.data.title[0] + cat.data.title.slice(1).toLowerCase() : cat.data.title} folder` : 'Folder not found', cat.data?.description || cat.data?.intro)
  const hero = useRef()
  const ready = !!(cat.data && projects.data)

  // the hero pins while you scroll and the big folder fills up file by file
  useGSAP(
    () => {
      if (!ready || reducedMotion() || !hero.current) return
      const folder = hero.current.querySelector('.folder')
      const mm = gsap.matchMedia()
      const build = (pin) => {
        emptyFolder(folder)
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: pin ? hero.current : folder,
            start: pin ? 'top top' : 'top 85%',
            end: pin ? '+=110%' : 'top 25%',
            pin,
            scrub: 0.7,
          },
          onUpdate: () => syncFolder(folder),
        })
        tl.fromTo(folder, { scale: 0.86, rotate: -4 }, { scale: 1, rotate: 0, duration: 2.2 }, 0)
        addDrops(tl, folder, 0.15, 0.4)
        if (pin) tl.to('.folder-hero-text', { y: -40, opacity: 0.35, duration: 1 }, 1.4)
      }
      mm.add('(min-width: 1001px)', () => build(true))
      mm.add('(max-width: 1000px)', () => build(false))
      return () => mm.revert()
    },
    { scope: ready ? hero : undefined, dependencies: [ready, slug] },
  )

  if (cat.loading || projects.loading) return <div className="page"><div className="section"><Loading label="Opening folder" variant="cards" count={3} /></div></div>
  if (cat.error || projects.error) return <div className="page"><ErrorState error={cat.error || projects.error} onRetry={() => { cat.reload(); projects.reload() }} /></div>
  if (!cat.data) return <NotFound what="folder" />

  const c = cat.data
  const list = all.data || []
  const idx = list.findIndex((x) => x.slug === slug)
  const next = list.length ? list[(idx + 1) % list.length] : null
  const count = projects.data?.length ?? 0

  return (
    <div className="page cat-page" style={{ '--a': c.accent }}>
      <header className="folder-hero" ref={hero}>
        <div className="folder-hero-text">
          <Breadcrumb current={c.title} />
          <p className="mono pink">◖ Folder {String(idx + 1).padStart(2, '0')} · {c.subtitle}</p>
          <div className="has-script">
            <SplitText as="h1" text={c.title} className="cat-title" immediate delay={0.45} />
            <Script text={c.subtitle} immediate delay={1} className="script-title script-left" />
          </div>
          <Reveal y={20} delay={0.7}>
            <p className="page-intro">{c.description}</p>
          </Reveal>
          <p className="mono result-count">
            {count} {count === 1 ? 'project' : 'projects'} inside · scroll to fill the folder ↓
          </p>
        </div>
        {/* the folder fills up with this category's projects */}
        <div className="folder-hero-stage">
          <div className="folder-hero-inner">
            <Folder key={slug} category={c} projects={projects.data || []} index={idx} size="lg" />
          </div>
        </div>
      </header>

      <section className="section">
        {count === 0 && <Empty>This folder is empty for now.</Empty>}
        {count > 0 && (
          <Reveal className="grid" stagger={0.08}>
            {projects.data.map((p, i) => (
              <ProjectCard key={p.slug} project={p} index={i} accent={c.accent} />
            ))}
          </Reveal>
        )}
      </section>
      {next && next.slug !== slug && (
        <NextLink to={`/folders/${next.slug}`} eyebrow="Next folder ◖" title={next.title} />
      )}
    </div>
  )
}
