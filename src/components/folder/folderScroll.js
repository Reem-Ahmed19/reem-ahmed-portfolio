import gsap from 'gsap'

// Helpers that turn folders into scroll-driven animations (used with GSAP ScrollTrigger + scrub)

const files = (folder) => [...folder.querySelectorAll('.f-file')]

/**
 * Hide every file of a folder, ready to fly in.
 * style 'drop'    → files wait above the folder
 * style 'scatter' → files wait scattered around the screen and fly in from everywhere
 */
export function emptyFolder(folder, style = 'drop') {
  files(folder).forEach((f, i) => {
    if (style === 'scatter') {
      const a = (i / 4) * Math.PI * 2 + Number(folder.dataset.seed || 0)
      gsap.set(f, {
        xPercent: Math.cos(a) * 320,
        yPercent: Math.sin(a) * 260 - 120,
        rotate: (i % 2 ? 1 : -1) * (25 + i * 8),
        scale: 1.35,
        opacity: 0,
      })
    } else {
      gsap.set(f, { yPercent: -280, opacity: 0, rotate: (i % 2 ? 1 : -1) * (10 + i * 4) })
    }
  })
  syncFolder(folder)
}

/**
 * Add "files drop in one by one" to a scrubbed timeline.
 * @param at       timeline position of the first file
 * @param spacing  gap between files (timeline units)
 */
export function addDrops(tl, folder, at = 0, spacing = 0.35) {
  const front = folder.querySelector('.f-front')
  files(folder).forEach((f, i) => {
    const t = at + i * spacing
    tl.to(f, { xPercent: 0, yPercent: 0, scale: 1, opacity: 1, rotate: 0, duration: 0.9, ease: 'back.out(1.5)' }, t)
    // the glass pocket squashes a little as each file lands
    tl.fromTo(
      front,
      { scaleY: 0.95, y: 4 },
      { scaleY: 1, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.45)', immediateRender: false },
      t + 0.55,
    )
  })
  return at + (files(folder).length - 1) * spacing + 0.9
}

/** update the count + dots from how many files are actually inside right now */
export function syncFolder(folder) {
  const fs = files(folder)
  const landed = fs.filter(
    (f) =>
      Number(gsap.getProperty(f, 'opacity')) > 0.85 &&
      Math.abs(Number(gsap.getProperty(f, 'yPercent'))) < 40 &&
      Math.abs(Number(gsap.getProperty(f, 'xPercent'))) < 40,
  ).length
  const total = Number(folder.dataset.total || 0)
  const n = folder.querySelector('.f-count-n')
  if (n) n.textContent = String(Math.round((total * landed) / (fs.length || 1)))
  folder.querySelectorAll('.f-dots i').forEach((d, i) => d.classList.toggle('on', i < landed))
  folder.classList.toggle('is-full', landed === fs.length)
  return landed === fs.length
}

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
