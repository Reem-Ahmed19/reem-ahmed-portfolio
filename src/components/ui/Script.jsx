import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

/**
 * Handwritten pink script laid over a bold title (decoration only, screen readers skip it).
 * It "writes itself" left to right when it scrolls into view.
 *   <div className="has-script"><h1>…</h1><Script text="all the work" /></div>
 */
export function Script({ text, className = '', delay = 0.2, immediate = false }) {
  const ref = useRef()
  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      gsap.fromTo(
        ref.current,
        { clipPath: 'inset(-20% 100% -40% -5%)', opacity: 0.4 },
        {
          clipPath: 'inset(-20% -5% -40% -5%)',
          opacity: 1,
          duration: 1.6,
          ease: 'power2.inOut',
          delay,
          scrollTrigger: immediate ? undefined : { trigger: ref.current, start: 'top 90%' },
        },
      )
    },
    { scope: ref, dependencies: [text] },
  )
  return (
    <span ref={ref} className={`script ${className}`} aria-hidden>
      {text}
    </span>
  )
}

/** "Hi, I'm Reem." → "Hi, I'm Reem", same words, written by hand */
export const toScript = (title = '') => String(title).replace(/[.!]+$/, '')
