import { useMemo, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { Folder } from './Folder'
import { emptyFolder, addDrops, syncFolder, reducedMotion } from './folderScroll'
import { Loading, ErrorState } from '../ui/bits'
import { useData } from '../../lib/useData'
import { getCategories, getProjects } from '../../lib/api'

gsap.registerPlugin(ScrollTrigger, useGSAP)

/**
 * Glass folders straight on the silk background, driven entirely by scroll.
 *
 * Desktop (pinned):
 *   1. only the first folder is on screen, big and centred; its files drop in one by one
 *   2. it moves into its place in the grid and the other folders rise in
 *   3. every other folder fills up, files flying in from the edges
 *   + a faint outlined word slides behind, folders tilt toward the mouse
 * Phones: each folder fills as it scrolls past.
 * Scrolling back up rewinds everything.
 */
export function FolderStage({ limit, cols: colsProp, word = 'FOLDERS' }) {
  const cats = useData(getCategories, [])
  const projects = useData(() => getProjects(), [])
  const byCat = useMemo(() => {
    const m = {}
    for (const p of projects.data || []) (m[p.category_slug] ||= []).push(p)
    return m
  }, [projects.data])
  const list = (cats.data || []).slice(0, limit || undefined)
  const ready = !!(cats.data && projects.data)
  // 4 folders → a 2×2 grid, more → 3 columns
  const cols = colsProp || (list.length <= 4 ? 2 : 3)
  const rows = Math.ceil(list.length / cols)

  const scene = useRef()
  const grid = useRef()
  const countEl = useRef()
  const bar = useRef()

  useGSAP(
    () => {
      if (!ready || reducedMotion()) return
      const folders = gsap.utils.toArray(grid.current.querySelectorAll('.folder'))
      const syncAll = () => {
        const full = folders.map(syncFolder).filter(Boolean).length
        if (countEl.current) countEl.current.textContent = String(full).padStart(2, '0')
      }
      const mm = gsap.matchMedia()

      // ── desktop: one pinned, scrubbed scene ──
      mm.add('(min-width: 821px)', () => {
        const [first] = folders
        folders.forEach((f) => emptyFolder(f, 'drop'))
        const g = grid.current
        // offsets that bring each folder to the middle of the grid (the pile)
        const toCenterX = (f) => g.clientWidth / 2 - (f.offsetLeft + f.offsetWidth / 2)
        const toCenterY = (f) => g.clientHeight / 2 - (f.offsetTop + f.offsetHeight / 2)
        const big = () => Math.min(1.9, (g.clientHeight * 0.6) / first.offsetHeight, (g.clientWidth * 0.46) / first.offsetWidth)

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: scene.current,
            start: 'top top',
            end: () => `+=${window.innerHeight * (1.6 + (folders.length - 1) * 0.45)}`,
            pin: true,
            scrub: 0.9,
            invalidateOnRefresh: true,
          },
          // sync on the timeline itself (it keeps moving after the scroll stops, because of scrub smoothing)
          onUpdate() {
            syncAll()
            if (bar.current) bar.current.style.transform = `scaleX(${this.progress()})`
          },
        })

        // 1, only the first folder, big and centred, fills up (nothing else on screen)
        const [, ...rest] = folders
        tl.fromTo(first, { x: () => toCenterX(first), y: () => toCenterY(first), scale: big, zIndex: 2 }, { x: () => toCenterX(first), y: () => toCenterY(first), scale: big, duration: 0.3 }, 0)
        tl.fromTo(rest, { opacity: 0, y: 120, scale: 0.85 }, { opacity: 0, y: 120, scale: 0.85, duration: 0.3 }, 0)
        const filled = addDrops(tl, first, 0.25, 0.5)

        // 2, it moves into its place in the grid and the others rise in
        tl.to(first, { x: 0, y: 0, scale: 1, duration: 1.3, ease: 'power3.inOut' }, filled + 0.25)
        tl.to(rest, { opacity: 1, y: 0, scale: 1, duration: 1.1, ease: 'power3.out', stagger: 0.12 }, filled + 0.7)
        tl.set(first, { zIndex: 'auto' }, filled + 1.6)

        // 3, the rest fill up, one after another
        let at = filled + 1.8
        folders.slice(1).forEach((f) => {
          addDrops(tl, f, at, 0.24)
          at += 0.75
        })
        tl.to({}, { duration: 0.6 })

        // giant outlined word slides behind for the whole scene
        tl.fromTo('.fscene-word', { xPercent: 12 }, { xPercent: -52, duration: tl.duration() }, 0)
        syncAll()

        // folders lean toward the mouse, plus a kick from scroll speed
        const bodies = folders.map((f) => f.querySelector('.f-body'))
        gsap.set(bodies, { transformPerspective: 1000 })
        const rx = gsap.quickTo(bodies, 'rotateX', { duration: 0.7, ease: 'power3.out' })
        const ry = gsap.quickTo(bodies, 'rotateY', { duration: 0.7, ease: 'power3.out' })
        const tilt = { mx: 0, my: 0, v: 0 }
        const apply = () => {
          rx(-tilt.my * 9 + tilt.v)
          ry(tilt.mx * 12)
        }
        const onMove = (e) => {
          tilt.mx = e.clientX / innerWidth - 0.5
          tilt.my = e.clientY / innerHeight - 0.5
          apply()
        }
        window.addEventListener('pointermove', onMove)
        let idle
        const st = ScrollTrigger.create({
          trigger: scene.current,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => {
            tilt.v = gsap.utils.clamp(-14, 14, self.getVelocity() / -170)
            apply()
            clearTimeout(idle)
            idle = setTimeout(() => {
              tilt.v = 0
              apply()
            }, 140)
          },
        })
        return () => {
          window.removeEventListener('pointermove', onMove)
          st.kill()
          clearTimeout(idle)
        }
      })

      // ── phones / tablets: each folder fills as it passes ──
      mm.add('(max-width: 820px)', () => {
        folders.forEach((f, i) => {
          emptyFolder(f, 'drop')
          const tl = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: f, start: 'top 92%', end: 'top 30%', scrub: 0.6 },
            onUpdate: syncAll,
          })
          tl.fromTo(f, { y: 70, rotate: i % 2 ? 6 : -6, scale: 0.88 }, { y: 0, rotate: 0, scale: 1, duration: 0.8, ease: 'power2.out' }, 0)
          addDrops(tl, f, 0.2, 0.3)
        })
        gsap.to('.fscene-word', {
          xPercent: -40,
          ease: 'none',
          scrollTrigger: { trigger: scene.current, start: 'top bottom', end: 'bottom top', scrub: true },
        })
      })
      return () => mm.revert()
    },
    { scope: scene, dependencies: [ready, list.length] },
  )

  if (cats.error || projects.error) return <ErrorState error={cats.error || projects.error} onRetry={() => { cats.reload(); projects.reload() }} />
  if (!ready) return <Loading label="Opening folders" variant="cards" count={4} />

  return (
    <div className="fscene" ref={scene}>
      <div className="fscene-word" aria-hidden>
        {word} <span>✦</span> {word}
      </div>

      <div className="stage-grid" ref={grid} style={{ '--cols': cols, '--rows': rows }}>
        {list.map((c, i) => (
          <Folder key={c.slug} category={c} projects={byCat[c.slug] || []} index={i} to={`/folders/${c.slug}`} />
        ))}
      </div>
      <div className="fscene-hud mono" aria-hidden>
        <span>
          ◖ <b ref={countEl}>00</b> / {String(list.length).padStart(2, '0')} folders filled
        </span>
        <span className="fscene-bar">
          <span ref={bar} />
        </span>
        <span className="fscene-tip">scroll to fill · hover to peek · click to open</span>
      </div>

    </div>
  )
}
