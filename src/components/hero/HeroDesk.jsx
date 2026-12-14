import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Scene } from '../../three/Scene'
import { HeroOverlay } from './HeroOverlay'
import { useStore } from '../../store'
import { getCategories } from '../../lib/api'
import { lockScroll } from '../../lib/lenis'

// how long each automatic step lasts (ms)
const TIMING = { boot: 3300, reading: 1900, ready: 2000, zoom: 1150 }

/** The 3D desk hero. Selecting a disc ends on /folders/:slug */
export function HeroDesk() {
  const phase = useStore((s) => s.phase)
  const categories = useStore((s) => s.categories)
  const navigate = useNavigate()
  const wrap = useRef()
  const [visible, setVisible] = useState(true)

  // categories from Supabase (or the local seed)
  useEffect(() => {
    if (useStore.getState().categories.length) return
    getCategories()
      .then((c) => useStore.getState().setCategories(c))
      .catch(() => {})
  }, [])

  // fonts used inside the 3D textures
  useEffect(() => {
    const fonts = ['40px Milany', '500 40px Poppins', '600 40px Poppins']
    Promise.all(fonts.map((f) => document.fonts.load(f)))
      .catch(() => {})
      .finally(() => useStore.getState().setFontsReady())
  }, [])

  // automatic steps of the sequence
  useEffect(() => {
    if (phase === 'boot' && useStore.getState().booted) {
      useStore.getState().setPhase('desk')
      return
    }
    const next = { boot: 'desk', reading: 'ready', ready: 'zoom', zoom: 'inside' }[phase]
    if (!next) return
    const id = setTimeout(() => {
      const s = useStore.getState()
      if (s.phase !== phase) return
      if (next === 'inside') {
        // keep the zoomed-in screen until the page changes (reset happens on unmount)
        s.setPhase('inside')
        navigate(`/folders/${s.selected}`)
      } else {
        s.setPhase(next)
        if (phase === 'boot') useStore.setState({ booted: true, deskAt: performance.now() })
      }
    }, TIMING[phase])
    return () => clearTimeout(id)
  }, [phase, navigate])

  // no page scrolling while a disc sequence is running
  useEffect(() => {
    const busy = !['desk', 'boot'].includes(phase)
    lockScroll(busy)
    if (busy) window.scrollTo({ top: 0 })
  }, [phase])
  useEffect(
    () => () => {
      lockScroll(false)
      // reset the desk for when the visitor comes back
      const { phase } = useStore.getState()
      if (phase !== 'boot') useStore.setState({ phase: 'desk', selected: null, hovered: null })
    },
    [],
  )

  // keyboard shortcuts
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea')) return
      const s = useStore.getState()
      if (e.key === 'Escape') {
        if (s.phase === 'case') s.closeCase()
        else s.eject()
      }
      if (e.key === 'Enter' && s.phase === 'case') s.insert()
      if (e.key.toLowerCase() === 'z') s.zoomNow()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // pause the 3D render loop when the hero is scrolled out of view
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.02 })
    io.observe(wrap.current)
    return () => io.disconnect()
  }, [])

  return (
    <section className="hero" ref={wrap} aria-label="Interactive desk: pick a CD to open a category">
      <div className="canvas-wrap">{categories.length > 0 && <Scene active={visible} />}</div>
      <HeroOverlay />
    </section>
  )
}
