import { useState } from 'react'
import { useStore } from '../../store'

function CasesMenu() {
  const phase = useStore((s) => s.phase)
  const categories = useStore((s) => s.categories)
  const select = useStore((s) => s.select)
  const [open, setOpen] = useState(false)
  const canPick = phase === 'desk'
  return (
    <div className={`hero-cases ${phase === 'boot' ? 'is-hidden' : ''}`}>
      <button className="pill is-active" onClick={() => setOpen((o) => !o)} aria-expanded={open} disabled={!canPick}>
        Cases ▾
      </button>
      {open && canPick && (
        <ul className="drop-menu up" role="menu">
          {categories.map((c, i) => (
            <li key={c.slug}>
              <button
                role="menuitem"
                onClick={() => {
                  setOpen(false)
                  select(c.slug)
                }}
              >
                <span className="num">{String(i + 1).padStart(2, '0')}</span>
                {c.title}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function HoverLabel() {
  const hovered = useStore((s) => s.hovered)
  const phase = useStore((s) => s.phase)
  const categories = useStore((s) => s.categories)
  const cat = categories.find((c) => c.slug === hovered)
  return (
    <div className={`hover-label ${cat && phase === 'desk' ? 'is-on' : ''}`} aria-hidden>
      {cat && (
        <>
          <span className="pink">{cat.title}</span>
          <small>{cat.subtitle} · click to open</small>
        </>
      )}
    </div>
  )
}

function DeskPrompt() {
  const phase = useStore((s) => s.phase)
  const hovered = useStore((s) => s.hovered)
  return (
    <p className={`prompt ${phase === 'desk' && !hovered ? 'is-on' : ''}`}>
      Pick a CD from the desk <span className="pink">↘</span>
    </p>
  )
}

// On phones the cases are small, so we also show them as a tappable rail
function Rail() {
  const phase = useStore((s) => s.phase)
  const select = useStore((s) => s.select)
  const categories = useStore((s) => s.categories)
  return (
    <div className={`rail ${phase === 'desk' ? 'is-on' : ''}`}>
      {categories.map((c, i) => (
        <button key={c.slug} className="rail-cd" onClick={() => select(c.slug)}>
          <span className="rail-disc" style={{ '--a': c.accent }} />
          <span className="rail-txt">
            <small>{String(i + 1).padStart(2, '0')}</small>
            {c.title}
          </span>
        </button>
      ))}
    </div>
  )
}

function CaseActions() {
  const phase = useStore((s) => s.phase)
  const insert = useStore((s) => s.insert)
  const closeCase = useStore((s) => s.closeCase)
  return (
    <div className={`case-actions ${phase === 'case' ? 'is-on' : ''}`}>
      <button className="btn btn-pink" onClick={insert}>
        Insert disc ⏏
      </button>
      <button className="btn" onClick={closeCase}>
        Put it back
      </button>
    </div>
  )
}

function Hints() {
  const phase = useStore((s) => s.phase)
  if (phase === 'boot') return null
  return (
    <div className="hints" aria-hidden>
      <span><kbd>Enter</kbd> insert</span>
      <span><kbd>Esc</kbd> back</span>
      <span className="scroll-hint">scroll ↓</span>
    </div>
  )
}

function Fade() {
  const phase = useStore((s) => s.phase)
  return <div className={`hero-fade ${phase === 'zoom' || phase === 'inside' ? 'is-on' : ''}`} />
}

export function HeroOverlay() {
  return (
    <div className="ui">
      <CasesMenu />
      <DeskPrompt />
      <HoverLabel />
      <Rail />
      <CaseActions />
      <Hints />
      <Fade />
    </div>
  )
}
