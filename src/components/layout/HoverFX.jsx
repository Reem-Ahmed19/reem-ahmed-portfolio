import { useEffect } from 'react'

/**
 * Creative hovers for everything you can click (mouse / trackpad only).
 *  - FILL:  buttons and pills fill with colour from the exact point the cursor came in,
 *           and lean a little toward the cursor (magnetic)
 *  - TILT:  image cards tilt in 3D toward the cursor with a moving light
 * The look lives in hovers.css; this file only feeds the cursor position to CSS.
 */
const FILL = '.btn, .chip, .pill, .subnav-tab, .pj-chips a, .x-cta-btn, .m-home, .search-clear, .pj-lb-btn, .pj-lb-close, .x-tool-go'
const MAGNET = '.btn, .chip, .pill, .menu-btn, .pj-lb-btn, .pj-lb-close, .footer-bottom button'
const TILT = '.pcard-media, .x-drift-card .cover, .x-mini .cover, .pj-frame, .x-tool, .pj-fact, .pj-case, .pj-next-art'

export function HoverFX() {
  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine) return
    document.documentElement.classList.add('has-fx')

    let magnet = null
    let tilt = null
    let frame = 0
    let last = null

    const reset = (el, kind) => {
      if (!el) return
      el.classList.remove('fx-on')
      if (kind === 'magnet') el.style.translate = ''
      if (kind === 'tilt') {
        el.style.rotate = ''
        el.classList.remove('fx-tilt')
      }
    }

    // where the cursor entered: the colour fill grows from there
    const over = (e) => {
      const f = e.target.closest?.(FILL)
      if (f && !f.contains(e.relatedTarget)) {
        const r = f.getBoundingClientRect()
        f.style.setProperty('--mx', `${e.clientX - r.left}px`)
        f.style.setProperty('--my', `${e.clientY - r.top}px`)
        f.style.setProperty('--fx-d', `${Math.hypot(r.width, r.height) * 2.2}px`)
      }
    }
    // where it left: the fill shrinks back toward that edge
    const out = (e) => {
      const f = e.target.closest?.(FILL)
      if (f && !f.contains(e.relatedTarget)) {
        const r = f.getBoundingClientRect()
        f.style.setProperty('--mx', `${e.clientX - r.left}px`)
        f.style.setProperty('--my', `${e.clientY - r.top}px`)
      }
    }

    const step = () => {
      frame = 0
      const e = last
      if (!e) return
      const t = e.target

      const m = calm ? null : t.closest?.(MAGNET)
      if (m !== magnet) {
        reset(magnet, 'magnet')
        magnet = m
      }
      if (m) {
        const r = m.getBoundingClientRect()
        const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2)
        const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2)
        m.style.translate = `${(dx * 6).toFixed(1)}px ${(dy * 5).toFixed(1)}px`
      }

      const k = t.closest?.(TILT)
      if (k !== tilt) {
        reset(tilt, 'tilt')
        tilt = k
        if (k) {
          k.classList.add('fx-tilt')
          const p = k.parentElement
          if (p && getComputedStyle(p).perspective === 'none') p.style.perspective = '1000px'
        }
      }
      if (k) {
        const r = k.getBoundingClientRect()
        const nx = (e.clientX - r.left) / r.width // 0..1
        const ny = (e.clientY - r.top) / r.height
        k.style.setProperty('--gx', `${(nx * 100).toFixed(1)}%`)
        k.style.setProperty('--gy', `${(ny * 100).toFixed(1)}%`)
        if (!calm) {
          const ax = -(ny - 0.5)
          const ay = nx - 0.5
          const deg = Math.min(1, Math.hypot(ax, ay) * 2) * 7
          k.style.rotate = `${ax.toFixed(3)} ${ay.toFixed(3)} 0 ${deg.toFixed(2)}deg`
        }
        k.classList.add('fx-on')
      }
    }

    const move = (e) => {
      last = e
      if (!frame) frame = requestAnimationFrame(step)
    }
    const leaveWindow = () => {
      reset(magnet, 'magnet')
      reset(tilt, 'tilt')
      magnet = tilt = null
    }

    document.addEventListener('pointerover', over)
    document.addEventListener('pointerout', out)
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('mouseleave', leaveWindow)
    return () => {
      document.removeEventListener('pointerover', over)
      document.removeEventListener('pointerout', out)
      window.removeEventListener('pointermove', move)
      document.removeEventListener('mouseleave', leaveWindow)
      cancelAnimationFrame(frame)
      document.documentElement.classList.remove('has-fx')
    }
  }, [])
  return null
}
