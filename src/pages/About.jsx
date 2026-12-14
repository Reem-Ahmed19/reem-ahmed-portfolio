import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHead, NextLink, Loading, ErrorState } from '../components/ui/bits'
import { ScrollWords, Reveal, ClipReveal, Parallax, SplitText } from '../components/ui/motion'
import { Marquee } from '../components/ui/Marquee'
import { useData } from '../lib/useData'
import { getProfile, getProjects, getCategories, getExperience, getEducation, getSkills } from '../lib/api'
import { Head, StatBand, FolderTiles, CoverDrift, NowBoard, BigLine, CtaBand } from '../components/sections/Sections'

const PRINCIPLES = [
  { t: 'Clarity first', d: 'If someone has to think about the interface, it isn’t done yet.' },
  { t: 'Design in the browser', d: 'I prototype in code early. Real constraints make better ideas.' },
  { t: 'Details on purpose', d: 'Motion and type should explain something, not just decorate.' },
  { t: 'Test with people', d: 'Five quick tests beat fifty opinions in a meeting.' },
]

function Portrait({ src }) {
  const [broken, setBroken] = useState(false)
  return (
    <ClipReveal className="portrait">
      <Parallax speed={0.15}>
        {src && !broken ? (
          <img src={src} alt="Portrait of Reem Ahmed" onError={() => setBroken(true)} />
        ) : (
          <div className="portrait-ph">
            <span>Your photo</span>
            <small className="mono">public/about/portrait.jpg</small>
          </div>
        )}
      </Parallax>
    </ClipReveal>
  )
}

export default function About() {
  const { data: p, loading, error, reload } = useData(getProfile, [])
  const projects = useData(() => getProjects(), []).data
  const cats = useData(getCategories, []).data
  const exp = useData(getExperience, []).data
  const edu = useData(getEducation, []).data
  const langs = (useData(getSkills, []).data || []).filter((s) => /arabic|english|french|german|spanish/i.test(s.name))
  const featured = projects?.filter((x) => x.featured)
  const certs = edu?.filter((x) => x.kind !== 'education').length || 0
  return (
    <div className="page">
      <PageHead pageKey="about" />
      {(loading || error) && (
        <div className="section">
          {loading && <Loading label="Loading about me" variant="split" />}
          {error && <ErrorState error={error} onRetry={reload} />}
        </div>
      )}
      {p && (
        <>
          <section className="section about-grid">
            <Portrait src={p.portrait_url} />
            <div className="about-copy">
              <ScrollWords text={p.bio} />
              <Reveal className="facts" stagger={0.08}>
                <div><span className="mono">Role</span><strong>{p.role}</strong></div>
                <div><span className="mono">Age</span><strong>21</strong></div>
                <div><span className="mono">Studies</span><strong>UI/UX · EUI, year 4</strong></div>
                <div><span className="mono">Status</span><strong>{p.availability}</strong></div>
              </Reveal>
            </div>
          </section>

          <Marquee items={['RESEARCH', '◖', 'INTERFACE', '◖', 'MOTION', '◖', 'CODE', '◖']} reverse speed={24} />

          <section className="section">
            <div className="sec-head">
              <p className="mono pink">◖ How I think</p>
              <SplitText as="h2" text="Four rules I design by" className="sec-title" />
            </div>
            <Reveal className="principles" stagger={0.1}>
              {PRINCIPLES.map((x, i) => (
                <article key={x.t} className="principle">
                  <span className="mono pink">0{i + 1}</span>
                  <h3>{x.t}</h3>
                  <p>{x.d}</p>
                </article>
              ))}
            </Reveal>
          </section>

          <section className="section">
            <Head n="01" label="In numbers" />
            <StatBand
              items={[
                { n: projects?.length || 0, label: 'Projects in this portfolio' },
                { n: cats?.length || 0, label: 'Sides of my work' },
                { n: certs, label: 'Certificates & awards' },
                { n: exp?.length || 0, label: 'Student leadership roles' },
              ]}
            />
          </section>

          <section className="section">
            <BigLine text={p.tagline} by={p.name} />
          </section>

          <section className="section">
            <Head n="02" label="What I make" title="Four folders, one designer" />
            <FolderTiles cats={cats} />
          </section>

          <section className="section-wide">
            <div className="section" style={{ paddingBottom: 30 }}>
              <Head n="03" label="Highlights" title="A few I’m proud of" />
            </div>
            <CoverDrift projects={featured?.length >= 4 ? featured : projects} cats={cats} />
          </section>

          <section className="section">
            <Head n="04" label="Off the screen" title="What I’m doing right now" />
            <NowBoard
              items={exp
                ?.filter((x) => /now|present/i.test(x.end_date || ''))
                .map((x) => ({ since: `Since ${x.start_date}`, title: x.role, sub: x.company }))}
            />
          </section>

          {langs.length > 0 && (
            <section className="section">
              <Head n="05" label="Languages" title="I speak" />
              <div className="x-lang">
                {langs.map((l) => (
                  <Reveal key={l.name} className="x-lang-card">
                    <span className="x-lang-word" lang={/arabic/i.test(l.name) ? 'ar' : 'en'}>
                      {/arabic/i.test(l.name) ? 'العربية' : l.name}
                    </span>
                    <span className="mono pink">{l.name} · {l.level}</span>
                  </Reveal>
                ))}
              </div>
            </section>
          )}

          <section className="section about-links">
            <Link to="/resume" className="btn btn-pink">Read my resume</Link>
            <Link to="/experience" className="btn">Experience</Link>
            <Link to="/education" className="btn">Education</Link>
          </section>
          <CtaBand title="Want to work together?" text={p.availability} />
          <NextLink to="/skills" eyebrow="Next ◖" title="Skills & tools" />
        </>
      )}
    </div>
  )
}
