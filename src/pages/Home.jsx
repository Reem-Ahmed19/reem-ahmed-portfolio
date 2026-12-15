import { useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { HeroDesk } from '../components/hero/HeroDesk'
import { ScrollWords, Reveal, Counter } from '../components/ui/motion'
import { Cover, Loading, ErrorState } from '../components/ui/bits'
import { Marquee } from '../components/ui/Marquee'
import { FolderStage } from '../components/folder/FolderStage'
import { SecHead } from '../components/ui/bits'
import { useData } from '../lib/useData'
import { getProfile, getProjects, getCategories, getServices } from '../lib/api'

/* Featured projects stack: each card pins and shrinks as the next slides over */
function FeaturedStack({ projects, categories }) {
  const ref = useRef()
  useGSAP(
    () => {
      const cards = gsap.utils.toArray('.stack-card')
      cards.forEach((card, i) => {
        if (i === cards.length - 1) return
        gsap.to(card.querySelector('.stack-inner'), {
          scale: 0.9,
          opacity: 0.35,
          filter: 'blur(2px)',
          ease: 'none',
          scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top 15%', scrub: true },
        })
      })
    },
    { scope: ref, dependencies: [projects.length] },
  )
  const accent = (slug) => categories?.find((c) => c.slug === slug)?.accent
  return (
    <div className="stack" ref={ref}>
      {projects.map((p, i) => (
        <article className="stack-card" key={p.slug} style={{ '--top': `${90 + i * 22}px` }}>
          <Link to={`/work/${p.slug}`} className="stack-inner" data-cursor="Open">
            <div className="stack-text">
              <span className="mono pink">
                {String(i + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
              </span>
              <h3>{p.title}</h3>
              <p>{p.summary}</p>
              <ul className="tags">
                {p.tools?.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <span className="link-arrow">View project →</span>
            </div>
            <Cover project={p} index={i} accent={accent(p.category_slug)} className="stack-cover" />
          </Link>
        </article>
      ))}
    </div>
  )
}

/* monospace rows that dim/brighten, hovered row slides right */
function ServiceRows({ services }) {
  return (
    <ul className="rows">
      {services.map((s, i) => (
        <li key={s.title}>
          <Link to="/services" className="row">
            <span className="row-n">0{i + 1}</span>
            <span className="row-t">{s.title}</span>
            <span className="row-d">{s.description}</span>
            <span className="row-a">→</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default function Home() {
  const profile = useData(getProfile, [])
  const featured = useData(() => getProjects({ featured: true }), [])
  const cats = useData(getCategories, [])
  const services = useData(getServices, [])
  const all = useData(() => getProjects(), [])

  return (
    <>
      <h1 className="sr-only">Reem Ahmed, UI/UX designer and front-end developer</h1>
      <HeroDesk />

      <section className="section intro">
        <SecHead n="01" label="Hello" />
        {profile.data && <ScrollWords text={profile.data.tagline + ' ' + profile.data.bio} />}
        <Reveal className="intro-ctas" y={20}>
          <Link to="/about" className="btn btn-pink">About me</Link>
          <Link to="/work" className="btn">See all work</Link>
        </Reveal>
      </section>

      <Marquee items={['UI / UX', '✦', 'WEB APPS', '✦', 'BRANDING', '✦', '3D & MOTION', '✦']} speed={28} />

      <section className="section">
        <SecHead n="02" label="Selected work" title="Things I’m proud of" link={{ to: '/work', label: 'All work' }} />
        {featured.loading && <Loading label="Loading projects" variant="cards" count={3} />}
        {featured.error && <ErrorState error={featured.error} onRetry={featured.reload} />}
        {featured.data && <FeaturedStack projects={featured.data} categories={cats.data} />}
      </section>

      <section className="section">
        <SecHead n="03" label="Folders" title="Every category is a folder" link={{ to: '/folders', label: 'Open all folders' }} />
        {/* pinned: scroll fills the folders */}
        <FolderStage limit={4} cols={2} />
      </section>

      <section className="section">
        <SecHead n="04" label="What I do" title="Research to React" link={{ to: '/services', label: 'How I work' }} />
        {services.data && <ServiceRows services={services.data} />}
      </section>

      <section className="section stats">
        <SecHead n="05" label="In numbers" />
        <Reveal className="stats-grid" stagger={0.12}>
          <div><strong><Counter to={all.data?.length || 0} /></strong><span className="mono">Projects</span></div>
          <div><strong><Counter to={cats.data?.length || 0} /></strong><span className="mono">Folders</span></div>
          <div><strong><Counter to={4} /></strong><span className="mono">Years of study</span></div>
          <div><strong><Counter to={100} suffix="%" /></strong><span className="mono">Built by me</span></div>
        </Reveal>
      </section>
    </>
  )
}
