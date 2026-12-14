import { PageHead, Loading, NextLink, ErrorState } from '../components/ui/bits'
import { Reveal } from '../components/ui/motion'
import { useData } from '../lib/useData'
import { getProfile, getExperience, getEducation, getSkills, getProjects } from '../lib/api'
import { Head, StatBand, CtaBand } from '../components/sections/Sections'

export default function Resume() {
  const profile = useData(getProfile, [])
  const exp = useData(getExperience, [])
  const edu = useData(getEducation, [])
  const skills = useData(getSkills, [])
  const p = profile.data
  const projects = useData(() => getProjects(), []).data
  const langs = (skills.data || []).filter((s) => /arabic|english|french|german|spanish/i.test(s.name))

  return (
    <div className="page">
      <PageHead pageKey="resume">
        <div className="resume-actions">
          {p?.resume_url && (
            <a href={p.resume_url} className="btn btn-pink" download>
              Download PDF ↓
            </a>
          )}
          <button className="btn" onClick={() => window.print()}>
            Print this page
          </button>
        </div>
      </PageHead>
      {!p && (
        <div className="section">
          {profile.error ? <ErrorState error={profile.error} onRetry={profile.reload} /> : <Loading label="Loading CV" variant="split" />}
        </div>
      )}
      {p && (
        <Reveal className="resume-sheet" y={60}>
          <div className="rs-head">
            <div>
              <h2>{p.name}</h2>
              <p className="pink">{p.role}</p>
            </div>
            <div className="rs-contact mono">
              <a href={`mailto:${p.email}`}>{p.email}</a>
              <span>{p.location}</span>
            </div>
          </div>
          <p className="rs-bio">{p.bio}</p>
          <div className="rs-cols">
            <div>
              <h3 className="mono pink">Experience</h3>
              {exp.data?.map((x) => (
                <div key={x.role + x.company} className="rs-item">
                  <strong>{x.role}</strong>
                  <span>{x.company} · {x.start_date} to {x.end_date}</span>
                  <p>{x.description}</p>
                </div>
              ))}
              <h3 className="mono pink">Education</h3>
              {edu.data?.map((x) => (
                <div key={x.title} className="rs-item">
                  <strong>{x.title}</strong>
                  <span>{x.place} · {x.year}</span>
                </div>
              ))}
            </div>
            <div>
              <h3 className="mono pink">Skills</h3>
              <ul className="tags">
                {skills.data?.map((s) => (
                  <li key={s.name}>{s.name}</li>
                ))}
              </ul>
              <h3 className="mono pink">Links</h3>
              <ul className="rs-links">
                {p.socials?.map((s) => (
                  <li key={s.label}>
                    <a href={s.url} target="_blank" rel="noreferrer">{s.label} ↗</a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      )}
      {p && (
        <section className="section">
          <Head n="01" label="The CV in numbers" />
          <StatBand
            items={[
              { n: exp.data?.length || 0, label: 'Roles' },
              { n: edu.data?.filter((x) => x.kind !== 'education').length || 0, label: 'Courses & awards' },
              { n: skills.data?.length || 0, label: 'Skills listed' },
              { n: projects?.length || 0, label: 'Portfolio projects' },
            ]}
          />
        </section>
      )}

      {p && (
        <section className="section">
          <Head n="02" label="Quick facts" title="The essentials" />
          <Reveal className="x-split" stagger={0.08}>
            <div className="x-card">
              <span className="mono pink">Based in</span>
              <h3>{p.location}</h3>
              <p>{p.availability}</p>
            </div>
            <div className="x-card">
              <span className="mono pink">Languages</span>
              <h3>{langs.map((l) => l.name).join(' & ') || 'Arabic & English'}</h3>
              <p>{langs.map((l) => `${l.name}: ${l.level}`).join(' · ')}</p>
            </div>
          </Reveal>
        </section>
      )}

      {p?.resume_url && (
        <section className="section">
          <Head n="03" label="The original" title="My CV as a PDF" />
          <Reveal className="x-pdf">
            <iframe src={`${p.resume_url}#view=FitH`} title="Reem Ahmed CV (PDF)" loading="lazy" />
          </Reveal>
          <p className="center" style={{ marginTop: 24 }}>
            <a href={p.resume_url} className="btn btn-pink" download>Download PDF ↓</a>
          </p>
        </section>
      )}

      <CtaBand title="Like what you read?" text="Send me a message and I’ll reply within two days." />
      <NextLink to="/services" eyebrow="Next: How I work ◖" title="What I do" />
    </div>
  )
}
