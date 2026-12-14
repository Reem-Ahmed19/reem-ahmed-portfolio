// ─────────────────────────────────────────────────────────────
//  Site map, every page belongs to one group.
//  Header, menu, footer, breadcrumbs and the tab bar all read this.
// ─────────────────────────────────────────────────────────────
export const GROUPS = [
  {
    key: 'work',
    label: 'Work',
    items: [
      { to: '/work', label: 'All work', desc: 'Every project. Search it, filter it, open it.' },
      { to: '/folders', label: 'Folders', desc: 'Glass folders that fill up as you scroll.' },
    ],
  },
  {
    key: 'about',
    label: 'About me',
    items: [
      { to: '/about', label: 'About', desc: 'Who I am and how I think.' },
      { to: '/skills', label: 'Skills', desc: 'The craft and the tools.' },
      { to: '/experience', label: 'Experience', desc: 'Roles and projects that shaped me.' },
      { to: '/education', label: 'Education', desc: 'Degree, courses, certificates.' },
      { to: '/resume', label: 'Resume', desc: 'Everything on one page.' },
    ],
  },
  {
    key: 'how',
    label: 'How I work',
    items: [
      { to: '/services', label: 'What I do', desc: 'Research, UI, prototyping, front-end.' },
      { to: '/process', label: 'Process', desc: 'Five steps, every project.' },
    ],
  },
  {
    key: 'contact',
    label: 'Contact',
    items: [{ to: '/contact', label: 'Contact', desc: 'Say hi. I reply within two days.' }],
  },
]

/** the main links shown in the header (first page of each group) */
export const MAIN_LINKS = [
  { to: '/work', label: 'Work', match: ['/work', '/folders'] },
  { to: '/about', label: 'About', match: ['/about', '/skills', '/experience', '/education', '/resume'] },
  { to: '/services', label: 'How I work', match: ['/services', '/process'] },
  { to: '/contact', label: 'Contact', match: ['/contact'] },
]

export function groupFor(pathname) {
  if (pathname.startsWith('/work/') || pathname.startsWith('/folders/')) return GROUPS[0]
  return GROUPS.find((g) => g.items.some((i) => i.to === pathname)) || null
}

export function labelFor(pathname) {
  for (const g of GROUPS) for (const i of g.items) if (i.to === pathname) return i.label
  if (pathname === '/') return 'Home'
  if (pathname.startsWith('/work/')) return 'Project'
  if (pathname.startsWith('/folders/')) return 'Folder'
  return 'Loading'
}
