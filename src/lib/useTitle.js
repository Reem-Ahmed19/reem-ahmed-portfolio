import { useEffect } from 'react'

const SITE = 'Reem Ahmed'
const DEFAULT_DESC =
  'Reem Ahmed: UI/UX designer and front-end developer in Cairo. Research, interfaces, branding and web apps.'

/** Titles for the fixed pages (the project and folder pages set their own from their data) */
export const PAGE_TITLES = {
  '/': ['UI/UX Designer', DEFAULT_DESC],
  '/about': ['About', 'Who Reem is, how she works and what she cares about as a designer.'],
  '/work': ['All work', 'Every project: UX research, UI design, coding and branding. Search and filter by folder or tool.'],
  '/folders': ['Folders', 'Reem’s work sorted into four folders: UX research, UI design, coding and branding.'],
  '/services': ['What I do', 'Services: UX research, UI design, branding and front-end development.'],
  '/skills': ['Skills & tools', 'The tools and skills Reem uses in real projects.'],
  '/experience': ['Experience', 'Where Reem has worked and led: roles, clubs and teams.'],
  '/education': ['Education', 'Reem’s degree, courses and certificates.'],
  '/process': ['My process', 'How a project goes from research to a shipped interface.'],
  '/resume': ['Resume', 'Reem Ahmed’s résumé: everything on one page, ready to print.'],
  '/contact': ['Contact', 'Say hello: send Reem a message about a project or a role.'],
}

function setMeta(name, content) {
  let el = document.head.querySelector(`meta[name="${name}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute('name', name)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

/** Sets the browser-tab title and the page description */
export function setTitle(title, desc) {
  document.title = title ? `${title} · ${SITE}` : `${SITE} · UI/UX Designer`
  setMeta('description', desc || DEFAULT_DESC)
}

export function useTitle(title, desc) {
  useEffect(() => {
    if (title) setTitle(title, desc)
  }, [title, desc])
}

/** Used by the layout: fixed pages get their title from the list, unknown pages get "Not found" */
export function usePathTitle(pathname) {
  useEffect(() => {
    const clean = pathname.replace(/\/+$/, '') || '/'
    if (/^\/(work|folders|categories)\/[^/]+/.test(clean)) return // detail pages set their own
    const hit = PAGE_TITLES[clean]
    if (hit) setTitle(clean === '/' ? '' : hit[0], hit[1])
    else setTitle('Page not found')
  }, [pathname])
}
