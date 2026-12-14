import { Link, useLocation } from 'react-router-dom'
import { groupFor } from '../../lib/nav'

/** Breadcrumb: Home / About me / Skills */
export function Breadcrumb({ current }) {
  const { pathname } = useLocation()
  const g = groupFor(pathname)
  const page = current || g?.items.find((i) => i.to === pathname)?.label
  return (
    <nav className="crumbs mono" aria-label="Breadcrumb">
      <Link to="/">Home</Link>
      {g && g.items.length > 1 && (
        <>
          <span aria-hidden>/</span>
          <Link to={g.items[0].to}>{g.label}</Link>
        </>
      )}
      {page && (
        <>
          <span aria-hidden>/</span>
          <span aria-current="page" className="pink">{page}</span>
        </>
      )}
    </nav>
  )
}

/** Tabs for the other pages in the same group (sticky under the header) */
export function SubNav() {
  const { pathname } = useLocation()
  const g = groupFor(pathname)
  if (!g || g.items.length < 2) return null
  return (
    <nav className="subnav" aria-label={`${g.label} pages`}>
      <div className="subnav-inner">
        <span className="subnav-label mono">{g.label}</span>
        {g.items.map((it, i) => {
          const on = pathname === it.to
          return (
            <Link key={it.to} to={it.to} className={`subnav-tab ${on ? 'is-on' : ''}`} aria-current={on ? 'page' : undefined}>
              <span className="mono">0{i + 1}</span> {it.label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
