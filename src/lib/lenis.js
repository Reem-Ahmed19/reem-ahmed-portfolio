// shared smooth-scroll instance (set in SmoothScroll.jsx)
export const scroller = { lenis: null }

export function lockScroll(locked) {
  const l = scroller.lenis
  if (l) locked ? l.stop() : l.start()
  document.documentElement.classList.toggle('scroll-locked', locked)
}
