import { PageHead, Loading, NextLink } from '../components/ui/bits'
import { Reveal } from '../components/ui/motion'
import { useData } from '../lib/useData'
import { getProfile, getExperience, getEducation, getSkills } from '../lib/api'

export default function Resume() {
  const profile = useData(getProfile, [])
  const exp = useData(getExperience, [])
  const edu = useData(getEducation, [])
  const skills = useData(getSkills, [])
  const p = profile.data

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
      {!p && <Loading />}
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
      <NextLink to="/services" eyebrow="Next: How I work ◖" title="What I do" />
    </div>
  )
}
