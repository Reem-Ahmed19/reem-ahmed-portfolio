import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Splits text into words that slide up out of a mask when scrolled into view.
 * <SplitText as="h1" text="Hello there" />
 */
export function SplitText({ text, as: Tag = 'span', className = '', delay = 0, stagger = 0.06, immediate = false }) {
  const ref = useRef()
  useGSAP(
    () => {
      if (reduced()) return
      gsap.from(ref.current.querySelectorAll('.w > span'), {
        yPercent: 115,
        rotate: 4,
        duration: 1,
        ease: 'expo.out',
        stagger,
        delay,
        scrollTrigger: immediate ? undefined : { trigger: ref.current, start: 'top 88%' },
      })
    },
    { scope: ref, dependencies: [text] },
  )
  return (
    <Tag ref={ref} className={`split ${className}`} aria-label={text}>
      {String(text)
        .split(' ')
        .map((w, i) => (
          <span className="w" key={i} aria-hidden>
            <span>{w}</span>
          </span>
        ))}
    </Tag>
  )
}

/**
 * Words light up one by one as you scroll through the block (scrubbed).
 */
export function ScrollWords({ text, className = '' }) {
  const ref = useRef()
  useGSAP(
    () => {
      if (reduced()) return
      gsap.fromTo(
        ref.current.querySelectorAll('span'),
        { opacity: 0.12 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: 'none',
          scrollTrigger: { trigger: ref.current, start: 'top 80%', end: 'bottom 45%', scrub: true },
        },
      )
    },
    { scope: ref, dependencies: [text] },
  )
  return (
    <p ref={ref} className={`scroll-words ${className}`}>
      {String(text)
        .split(' ')
        .map((w, i) => (
          <span key={i}>{w} </span>
        ))}
    </p>
  )
}

/** Fades + slides children in when they enter the viewport. */
export function Reveal({ children, as: Tag = 'div', className = '', y = 50, delay = 0, stagger = 0, ...rest }) {
  const ref = useRef()
  useGSAP(
    () => {
      if (reduced()) return
      const targets = stagger ? ref.current.children : ref.current
      if (stagger && !targets.length) return // nothing inside yet (e.g. an empty list)
      gsap.from(targets, {
        y,
        opacity: 0,
        duration: 1.1,
        ease: 'expo.out',
        delay,
        stagger,
        scrollTrigger: { trigger: ref.current, start: 'top 90%' },
      })
    },
    { scope: ref },
  )
  return (
    <Tag ref={ref} className={className} {...rest}>
      {children}
    </Tag>
  )
}

/** Moves an element vertically while scrolling (speed: -1..1) */
export function Parallax({ children, speed = 0.2, className = '' }) {
  const ref = useRef()
  useGSAP(
    () => {
      if (reduced()) return
      gsap.fromTo(
        ref.current,
        { yPercent: -speed * 50 },
        {
          yPercent: speed * 50,
          ease: 'none',
          scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      )
    },
    { scope: ref },
  )
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}

/** Image/element revealed with a clip-path wipe on scroll */
export function ClipReveal({ children, className = '' }) {
  const ref = useRef()
  useGSAP(
    () => {
      if (reduced()) return
      gsap.fromTo(
        ref.current,
        { clipPath: 'inset(100% 0% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.4,
          ease: 'expo.inOut',
          scrollTrigger: { trigger: ref.current, start: 'top 85%' },
        },
      )
    },
    { scope: ref },
  )
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}

/** Number that counts up when visible */
export function Counter({ to, suffix = '' }) {
  const ref = useRef()
  useGSAP(
    () => {
      const o = { v: 0 }
      gsap.to(o, {
        v: to,
        duration: 1.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: ref.current, start: 'top 90%' },
        onUpdate: () => {
          if (ref.current) ref.current.textContent = Math.round(o.v) + suffix
        },
      })
    },
    { scope: ref, dependencies: [to] },
  )
  return <span ref={ref}>0{suffix}</span>
}
