import { useEffect, useRef, useState, useCallback } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { Cover } from '../ui/bits'
import { lockScroll, scroller } from '../../lib/lenis'

gsap.registerPlugin(ScrollTrigger)
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const pad = (n) => String(n).padStart(2, '0')

/* ───────────── chapter rail: shows which part of the case study you're reading ───────────── */
export function ChapterRail({ chapters }) {
  const [active, setActive] = useState(chapters[0]?.id)
  const [shown, setShown] = useState(true)
  const rail = useRef()

  useEffect(() => {
    const els = chapters.map((c) => document.getElementById(c.id)).filter(Boolean)
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id))
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    const st = ScrollTrigger.create({
      trigger: '.pj',
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (s) => rail.current && rail.current.style.setProperty('--p', s.progress.toFixed(4)),
    })
    // hide the rail once the case study is over (next project, footer)
    const end = document.querySelector('.pj-next-wrap') || document.querySelector('.pj-end')
    const st2 = end
      ? ScrollTrigger.create({ trigger: end, start: 'top 70%', onEnter: () => setShown(false), onLeaveBack: () => setShown(true) })
      : null
    return () => {
      io.disconnect()
      st.kill()
      st2?.kill()
    }
  }, [chapters])

  const go = (id) => {
    const el = document.getElementById(id)
    if (!el) return
    if (scroller.lenis) scroller.lenis.scrollTo(el, { offset: -90 })
    else el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <nav className={`pj-rail ${shown ? '' : 'is-hidden'}`} aria-label="Chapters" ref={rail}>
      <span className="pj-rail-line">
        <span />
      </span>
      {chapters.map((c, i) => (
        <button key={c.id} className={`pj-rail-dot ${active === c.id ? 'is-on' : ''}`} onClick={() => go(c.id)}>
          <span className="pj-rail-n mono">{pad(i + 1)}</span>
          <span className="pj-rail-t">{c.label}</span>
        </button>
      ))}
    </nav>
  )
}

/* ───────────── hero art: the cover in a jewel case, the disc slides out ───────────── */
export function CaseArt({ project, index, accent }) {
  const ref = useRef()
  useGSAP(
    () => {
      if (reduced()) return
      const caseEl = ref.current.querySelector('.pj-case')
      const disc = ref.current.querySelector('.pj-disc')
      gsap.fromTo(caseEl, { rotateY: -32, rotateX: 8, y: 60, opacity: 0 }, { rotateY: -16, rotateX: 4, y: 0, opacity: 1, duration: 1.4, ease: 'expo.out', delay: 0.4 })
      gsap.fromTo(disc, { xPercent: 0, opacity: 0 }, { xPercent: 42, opacity: 1, duration: 1.6, ease: 'expo.out', delay: 0.9 })
      // scrolling away straightens the case and tucks the disc back in
      gsap.timeline({ scrollTrigger: { trigger: ref.current, start: 'top 20%', end: 'bottom top', scrub: 0.8 } })
        .to(caseEl, { rotateY: 0, rotateX: 0, scale: 0.92, ease: 'none' }, 0)
        .to(disc, { xPercent: 0, rotate: 260, ease: 'none' }, 0)
    },
    { scope: ref },
  )
  return (
    <div className="pj-art" ref={ref} aria-hidden>
      <div className="pj-disc">
        <span className="pj-disc-label" style={{ background: accent }} />
      </div>
      <div className="pj-case">
        <Cover project={project} index={index} accent={accent} className="pj-case-cover" />
        <span className="pj-case-shine" />
        <span className="pj-case-spine mono">{project.title}</span>
      </div>
    </div>
  )
}

/* ───────────── story: the big chapter number stays put and flips as you read ───────────── */
export function Story({ items }) {
  const [on, setOn] = useState(0)
  const ref = useRef()
  useEffect(() => {
    const blocks = [...ref.current.querySelectorAll('.pj-beat')]
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setOn(+e.target.dataset.i)),
      { rootMargin: '-40% 0px -45% 0px' },
    )
    blocks.forEach((b) => io.observe(b))
    return () => io.disconnect()
  }, [items.length])

  useGSAP(
    () => {
      if (reduced()) return
      gsap.utils.toArray('.pj-beat-text').forEach((el) => {
        gsap.fromTo(el, { opacity: 0.18 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 85%', end: 'top 45%', scrub: true } })
      })
      gsap.fromTo('.pj-story-fill', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 60%', end: 'bottom 60%', scrub: true } })
    },
    { scope: ref, dependencies: [items.length] },
  )

  return (
    <div className="pj-story" ref={ref}>
      <div className="pj-story-side">
        <div className="pj-story-sticky">
          <div className="pj-story-num" aria-hidden>
            <span style={{ transform: `translateY(${-on * 100}%)` }}>
              {items.map((_, i) => (
                <b key={i}>{pad(i + 1)}</b>
              ))}
            </span>
          </div>
          <p className="pj-story-label mono">{items[on]?.label}</p>
          <span className="pj-story-line">
            <span className="pj-story-fill" />
          </span>
        </div>
      </div>
      <div className="pj-story-beats">
        {items.map((it, i) => (
          <section className={`pj-beat ${on === i ? 'is-on' : ''}`} data-i={i} key={it.label}>
            <p className="pj-beat-kicker mono">
              <span>{pad(i + 1)}</span> {it.label}
            </p>
            <p className="pj-beat-text">{it.text}</p>
          </section>
        ))}
      </div>
    </div>
  )
}

/* ───────────── screen recording that grows into place ───────────── */
export function GrowingVideo({ src, poster, title }) {
  const ref = useRef()
  useGSAP(
    () => {
      if (reduced()) return
      gsap.fromTo(
        ref.current.querySelector('.pj-window'),
        { scale: 0.72, borderRadius: 48, rotateX: 14 },
        { scale: 1, borderRadius: 18, rotateX: 0, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'center center', scrub: true } },
      )
    },
    { scope: ref },
  )
  return (
    <div className="pj-video" ref={ref}>
      <div className="pj-window">
        <div className="pv-bar" aria-hidden>
          <i /><i /><i />
          <span>{title}</span>
        </div>
        <video src={src} poster={poster || undefined} autoPlay muted loop playsInline preload="metadata" aria-label={`Screen recording of ${title}`} />
      </div>
    </div>
  )
}

/* ───────────── film strip of screens: scrolls sideways while the section is pinned ───────────── */
export function FilmStrip({ images, title, onOpen }) {
  const ref = useRef()
  const track = useRef()
  const counter = useRef()
  const bar = useRef()

  useGSAP(
    () => {
      if (reduced()) return
      const mm = gsap.matchMedia()
      mm.add('(min-width: 821px)', () => {
        const distance = () => Math.max(0, track.current.scrollWidth - window.innerWidth + 80)
        gsap.to(track.current, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: ref.current,
            start: 'top top',
            end: () => `+=${distance() + window.innerHeight * 0.3}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (s) => {
              const n = Math.min(images.length, Math.max(1, Math.round(s.progress * (images.length - 1)) + 1))
              if (counter.current) counter.current.textContent = pad(n)
              if (bar.current) bar.current.style.transform = `scaleX(${s.progress})`
            },
          },
        })
        // each frame straightens a little as it passes the middle
        gsap.utils.toArray(track.current.querySelectorAll('.pj-frame')).forEach((f, i) => {
          gsap.fromTo(f, { rotate: i % 2 ? 2.5 : -2.5 }, { rotate: 0, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: () => `+=${distance()}`, scrub: true } })
        })
      })
      return () => mm.revert()
    },
    { scope: ref, dependencies: [images.length] },
  )

  return (
    <div className="pj-strip" ref={ref}>
      <div className="pj-strip-head">
        <p className="mono pink">◖ Screens</p>
        <p className="pj-strip-count mono">
          <b ref={counter}>01</b> / {pad(images.length)}
        </p>
        <span className="pj-strip-bar">
          <span ref={bar} />
        </span>
        <p className="pj-strip-tip mono">Scroll to move · click to enlarge</p>
      </div>
      <div className="pj-strip-view">
        <div className="pj-track" ref={track}>
          {images.map((src, k) => (
            <button key={src} className={`pj-frame ${k % 3 === 1 ? 'tall' : ''}`} onClick={() => onOpen(k)} data-cursor="View">
              <img src={src} alt={`${title}, screen ${k + 1}`} loading="lazy" />
              <span className="pj-frame-n mono">{pad(k + 1)}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ───────────── full-screen viewer for the screens ───────────── */
export function Lightbox({ images, index, title, onClose, onMove }) {
  const open = index !== null
  const go = useCallback((d) => onMove((i) => (i + d + images.length) % images.length), [images.length, onMove])
  useEffect(() => {
    if (!open) return
    lockScroll(true)
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      lockScroll(false)
      window.removeEventListener('keydown', onKey)
    }
  }, [open, go, onClose])
  if (!open) return null
  return createPortal(
    <div className="pj-lb" role="dialog" aria-modal="true" aria-label={`${title} screens`} onClick={onClose}>
      <img key={images[index]} src={images[index]} alt={`${title}, screen ${index + 1}`} onClick={(e) => e.stopPropagation()} />
      <button className="pj-lb-btn prev" aria-label="Previous screen" onClick={(e) => (e.stopPropagation(), go(-1))}>←</button>
      <button className="pj-lb-btn next" aria-label="Next screen" onClick={(e) => (e.stopPropagation(), go(1))}>→</button>
      <button className="pj-lb-close" aria-label="Close" onClick={onClose}>✕</button>
      <p className="pj-lb-count mono">
        {pad(index + 1)} / {pad(images.length)}
      </p>
    </div>,
    document.body,
  )
}

/* ───────────── the result, with a highlighter sweep ───────────── */
export function Result({ text }) {
  const ref = useRef()
  useGSAP(
    () => {
      if (reduced()) return
      gsap.fromTo(ref.current.querySelector('mark'), { backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%', ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 75%', end: 'top 35%', scrub: true } })
    },
    { scope: ref },
  )
  return (
    <p className="pj-result" ref={ref}>
      <mark>{text}</mark>
    </p>
  )
}
