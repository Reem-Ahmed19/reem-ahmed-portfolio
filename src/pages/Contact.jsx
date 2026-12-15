import { useState } from 'react'
import { PageHead } from '../components/ui/bits'
import { Reveal } from '../components/ui/motion'
import { useData } from '../lib/useData'
import { getProfile, sendMessage } from '../lib/api'
import { Head } from '../components/sections/Sections'
import { Marquee } from '../components/ui/Marquee'

const TIPS = [
  { t: 'Who you are', d: 'Your name, and your company, club or team if you have one.' },
  { t: 'What you need', d: 'A design, a website, an internship, or something else entirely.' },
  { t: 'When', d: 'A rough deadline or start date helps me plan.' },
  { t: 'Links', d: 'Anything I should look at: a brief, a website or examples you like.' },
]

const EMPTY = { name: '', email: '', subject: '', message: '', website: '' }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const TOPICS = ['Internship', 'Freelance project', 'Full-time role', 'Just saying hi']

export function validate(v) {
  const e = {}
  if (v.name.trim().length < 2) e.name = 'Please enter your name (at least 2 characters).'
  else if (v.name.trim().length > 80) e.name = 'That name is a bit long. 80 characters max.'
  if (!v.email.trim()) e.email = 'Please enter your email.'
  else if (!EMAIL_RE.test(v.email.trim())) e.email = 'That email doesn’t look right, e.g. name@mail.com'
  if (v.subject.length > 120) e.subject = 'Subject is too long (120 max).'
  if (v.message.trim().length < 10) e.message = 'Tell me a little more, at least 10 characters.'
  else if (v.message.length > 3000) e.message = 'Message is too long (3000 max).'
  return e
}

function Field({ id, label, error, children, count }) {
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label htmlFor={id} className="mono">
        {label}
        {count}
      </label>
      {children}
      <p className="field-err" id={`${id}-err`} role={error ? 'alert' : undefined}>
        {error || ' '}
      </p>
    </div>
  )
}

export default function Contact() {
  const { data: p } = useData(getProfile, [])
  const [v, setV] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [status, setStatus] = useState({ state: 'idle', msg: '' }) // idle | sending | ok | error
  const [copied, setCopied] = useState(false)

  const change = (k) => (e) => {
    const next = { ...v, [k]: e.target.value }
    setV(next)
    if (touched[k]) setErrors(validate(next))
  }
  const blur = (k) => () => {
    setTouched((t) => ({ ...t, [k]: true }))
    setErrors(validate(v))
  }

  const submit = async (e) => {
    e.preventDefault()
    const errs = validate(v)
    setErrors(errs)
    setTouched({ name: true, email: true, subject: true, message: true })
    if (Object.keys(errs).length) {
      setStatus({ state: 'error', msg: 'Please fix the highlighted fields.' })
      document.getElementById(Object.keys(errs)[0])?.focus()
      return
    }
    if (v.website) return // honeypot: bots fill hidden fields
    setStatus({ state: 'sending', msg: '' })
    try {
      await sendMessage({
        name: v.name.trim(),
        email: v.email.trim().toLowerCase(),
        subject: v.subject.trim() || null,
        message: v.message.trim(),
      })
      setStatus({ state: 'ok', msg: 'Message sent! I’ll get back to you within two days.' })
      setV(EMPTY)
      setTouched({})
      setErrors({})
    } catch (err) {
      console.error(err)
      setStatus({ state: 'error', msg: 'Something went wrong sending your message. Please try again, or email me directly.' })
    }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(p.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* ignore */
    }
  }

  const aria = (k) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': `${k}-err` })

  return (
    <div className="page">
      <PageHead pageKey="contact" />
      <section className="section contact">
        <Reveal className="contact-side" stagger={0.1}>
          <div>
            <p className="mono pink">◖ Email</p>
            {p && (
              <button className="contact-mail" onClick={copy} data-cursor={copied ? 'Copied!' : 'Copy'}>
                {p.email}
              </button>
            )}
            <p className="mono small">{copied ? 'Copied to clipboard ✓' : 'Click to copy'}</p>
          </div>
          <div>
            <p className="mono pink">◖ Status</p>
            <p>{p?.availability}</p>
          </div>
          <div>
            <p className="mono pink">◖ Elsewhere</p>
            <ul className="footer-links">
              {p?.socials?.map((s) => (
                <li key={s.label}>
                  <a href={s.url} target="_blank" rel="noreferrer">{s.label} ↗</a>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <form className="form" onSubmit={submit} noValidate>
          <div className="topics" role="group" aria-label="What is it about?">
            {TOPICS.map((t) => (
              <button
                type="button"
                key={t}
                className={`chip ${v.subject === t ? 'is-on' : ''}`}
                onClick={() => setV({ ...v, subject: v.subject === t ? '' : t })}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="form-row">
            <Field id="name" label="Your name *" error={touched.name && errors.name}>
              <input id="name" name="name" value={v.name} onChange={change('name')} onBlur={blur('name')} autoComplete="name" {...aria('name')} />
            </Field>
            <Field id="email" label="Email *" error={touched.email && errors.email}>
              <input id="email" name="email" type="email" value={v.email} onChange={change('email')} onBlur={blur('email')} autoComplete="email" {...aria('email')} />
            </Field>
          </div>
          <Field id="subject" label="Subject" error={touched.subject && errors.subject}>
            <input id="subject" name="subject" value={v.subject} onChange={change('subject')} onBlur={blur('subject')} {...aria('subject')} />
          </Field>
          <Field
            id="message"
            label="Message *"
            error={touched.message && errors.message}
            count={<span className="count">{v.message.length}/3000</span>}
          >
            <textarea id="message" name="message" rows={6} value={v.message} onChange={change('message')} onBlur={blur('message')} {...aria('message')} />
          </Field>
          {/* honeypot, hidden from people, bots fill it in */}
          <input className="hp" tabIndex={-1} autoComplete="off" value={v.website} onChange={change('website')} aria-hidden />

          <button className="btn btn-pink submit" disabled={status.state === 'sending'}>
            {status.state === 'sending' ? 'Sending…' : 'Send message ⏏'}
          </button>
        </form>
      </section>

      <section className="section-wide">
        <Marquee items={['SAY HELLO', '◖', 'مرحبا', '◖', 'LET’S TALK', '◖']} speed={28} big />
      </section>

      {p && (
        <section className="section">
          <Head n="01" label="Elsewhere" title="Find me online" />
          <div className="x-links">
            <a className="x-link" href={`mailto:${p.email}`} data-cursor="Email">
              <span className="mono">Email</span>
              <strong className="x-link-mail">{p.email}</strong>
              <span aria-hidden>→</span>
            </a>
            {p.socials?.map((s) => (
              <a key={s.label} className="x-link" href={s.url} target="_blank" rel="noreferrer" data-cursor="Open">
                <span className="mono">{s.label}</span>
                <strong>{s.label === 'LinkedIn' ? 'Let’s connect' : s.label === 'Behance' ? 'More of my work' : s.label}</strong>
                <span aria-hidden>→</span>
              </a>
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <Head n="02" label="Before you write" title="What helps me reply fast" />
        <ol className="x-steps">
          {TIPS.map((t) => (
            <li key={t.t}>
              <strong>{t.t}</strong>
              <span>{t.d}</span>
            </li>
          ))}
        </ol>
      </section>

      <div
        className={`toast ${status.state === 'ok' ? 'is-ok' : ''} ${status.state === 'error' ? 'is-err' : ''} ${status.msg ? 'is-on' : ''}`}
        role="status"
        aria-live="polite"
      >
        <span>{status.state === 'ok' ? '✓' : '✕'}</span>
        <p>{status.msg}</p>
        <button onClick={() => setStatus({ state: 'idle', msg: '' })} aria-label="Dismiss">✕</button>
      </div>
    </div>
  )
}
