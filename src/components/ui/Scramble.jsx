import { useRef } from 'react'

const CHARS = '!<>_/[]{}=+*^?#01'

/** Text that scrambles into place on hover (pixel / terminal feel) */
export function Scramble({ text, className }) {
  const el = useRef()
  const raf = useRef()
  const play = () => {
    cancelAnimationFrame(raf.current)
    let frame = 0
    const total = text.length * 2.2 + 6
    const tick = () => {
      frame++
      el.current.textContent = text
        .split('')
        .map((c, i) => (c === ' ' ? ' ' : frame / 2.2 > i ? c : CHARS[(Math.random() * CHARS.length) | 0]))
        .join('')
      if (frame < total) raf.current = requestAnimationFrame(tick)
      else el.current.textContent = text
    }
    tick()
  }
  return (
    <span ref={el} className={className} onMouseEnter={play} onFocus={play}>
      {text}
    </span>
  )
}
