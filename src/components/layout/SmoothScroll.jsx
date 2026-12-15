import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { scroller } from '../../lib/lenis'

gsap.registerPlugin(ScrollTrigger)

/** Lenis smooth scrolling, synced with GSAP ScrollTrigger */
export function SmoothScroll() {
  const { pathname } = useLocation()

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const lenis = new Lenis({ duration: reduce ? 0 : 1.15, smoothWheel: !reduce })
    scroller.lenis = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      scroller.lenis = null
    }
  }, [])

  // content that loads late (project lists, images, text from Supabase) makes the page taller.
  // When that happens, re-measure every scroll animation so pinned scenes start in the right place
  // instead of covering the sections above them.
  useEffect(() => {
    const main = document.getElementById('main')
    if (!main || typeof ResizeObserver === 'undefined') return
    let last = main.offsetHeight
    let timer
    const onRefresh = () => (last = main.offsetHeight)
    ScrollTrigger.addEventListener('refresh', onRefresh)
    const ro = new ResizeObserver(() => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        const h = main.offsetHeight
        if (Math.abs(h - last) > 2) {
          last = h
          ScrollTrigger.refresh()
        }
      }, 200)
    })
    ro.observe(main)
    return () => {
      ro.disconnect()
      clearTimeout(timer)
      ScrollTrigger.removeEventListener('refresh', onRefresh)
    }
  }, [])

  // every new page starts at the top
  useEffect(() => {
    scroller.lenis?.scrollTo(0, { immediate: true, force: true })
    window.scrollTo(0, 0)
    const id = setTimeout(() => ScrollTrigger.refresh(), 400)
    return () => clearTimeout(id)
  }, [pathname])

  return null
}
