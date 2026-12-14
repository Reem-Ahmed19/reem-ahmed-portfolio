import { create } from 'zustand'

/*
  The whole hero is one small state machine:

  boot ──► desk ──► case ──► insert ──► reading ──► ready ──► zoom ──► inside
             ▲        │                                                  │
             └────────┘ (put back)          eject ◄──────────────────────┘
             ▲                                │
             └────────────────────────────────┘
*/
export const useStore = create((set, get) => ({
  phase: 'boot',
  selected: null, // id of the category whose case is open / disc in drive
  hovered: null,
  fontsReady: false,
  categories: [], // loaded from Supabase / seed (see HeroDesk)
  setCategories: (categories) => set({ categories }),
  bootStart: performance.now(),
  deskAt: 0, // when the lamp switched on (for the flicker)
  booted: false, // the boot animation only plays on the first visit

  setPhase: (phase) => set({ phase }),
  setHovered: (hovered) => set({ hovered }),
  setFontsReady: () => set({ fontsReady: true }),

  select: (id) => {
    if (get().phase !== 'desk') return
    set({ selected: id, phase: 'case', hovered: null })
  },
  closeCase: () => {
    if (get().phase === 'case') set({ phase: 'desk', selected: null })
  },
  insert: () => {
    if (get().phase === 'case') set({ phase: 'insert' })
  },
  zoomNow: () => {
    if (get().phase === 'ready') set({ phase: 'zoom' })
  },
  eject: () => {
    const p = get().phase
    if (['reading', 'ready', 'zoom', 'inside'].includes(p)) set({ phase: 'eject' })
  },
}))
