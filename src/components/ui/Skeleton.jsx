import { useNet, isNetworkError } from '../../lib/net'
import './skeleton.css'

/*
 * Loading and connection states, shaped like the real content so the page
 * doesn't jump when it arrives:
 *   cards  · project / certificate grids
 *   list   · rows with a thumbnail (experience, services)
 *   split  · picture + text (about, a project page)
 *   text   · a few lines (resume, small blocks)
 *   page   · a whole page heading (while a page's code downloads)
 */

const Line = ({ w = '100%', h }) => <span className="sk sk-line" style={{ width: w, height: h }} />

function Card() {
  return (
    <div className="sk-card">
      <span className="sk sk-cover" />
      <Line w="62%" h={18} />
      <Line w="90%" />
      <Line w="70%" />
      <div className="sk-chips">
        <span className="sk sk-chip" />
        <span className="sk sk-chip" />
      </div>
    </div>
  )
}

function Row() {
  return (
    <div className="sk-row">
      <span className="sk sk-thumb" />
      <div className="sk-row-text">
        <Line w="45%" h={18} />
        <Line w="85%" />
        <Line w="60%" />
      </div>
      <span className="sk sk-dot" />
    </div>
  )
}

export function Skeleton({ variant = 'text', count }) {
  if (variant === 'cards')
    return <div className="sk-grid">{Array.from({ length: count || 6 }, (_, i) => <Card key={i} />)}</div>
  if (variant === 'list')
    return <div className="sk-list">{Array.from({ length: count || 4 }, (_, i) => <Row key={i} />)}</div>
  if (variant === 'split')
    return (
      <div className="sk-split">
        <span className="sk sk-picture" />
        <div className="sk-lines">
          <Line w="70%" h={34} />
          <Line w="95%" />
          <Line w="88%" />
          <Line w="92%" />
          <Line w="60%" />
        </div>
      </div>
    )
  if (variant === 'page')
    return (
      <div className="sk-page-body">
        <Line w="120px" h={12} />
        <Line w="min(620px, 80%)" h={72} />
        <Line w="min(420px, 60%)" />
        <Skeleton variant="cards" count={3} />
      </div>
    )
  return (
    <div className="sk-lines">
      {Array.from({ length: count || 4 }, (_, i) => <Line key={i} w={['92%', '84%', '96%', '58%'][i % 4]} />)}
    </div>
  )
}

/** Little status pill shown above a loading area */
export function StatusPill({ tone = 'pink', children }) {
  return (
    <span className={`sk-pill tone-${tone}`} role="status" aria-live="polite">
      <i aria-hidden />
      {children}
    </span>
  )
}

/** Skeleton + "Loading…" pill that changes to a slow-connection note after a few seconds */
export function LoadingState({ label = 'Loading', variant = 'text', count, slow }) {
  const net = useNet()
  const isSlow = slow || net.slow
  return (
    <div className={`sk-wrap ${variant === 'page' ? 'sk-page' : ''}`} aria-busy="true">
      <StatusPill tone={!net.online ? 'red' : isSlow ? 'amber' : 'pink'}>
        {!net.online ? 'You’re offline, waiting for connection…' : isSlow ? 'Slow connection, still loading…' : `${label}…`}
      </StatusPill>
      <Skeleton variant={variant} count={count} />
    </div>
  )
}

export function WifiOff({ size = 64 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden className="sk-wifi">
      <path d="M8 26c13-12 35-12 48 0" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <path d="M17 35c8.5-7.5 21.5-7.5 30 0" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <path d="M26 44c3.5-3 8.5-3 12 0" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <circle cx="32" cy="52" r="4" fill="currentColor" />
      <path d="M14 12l38 40" stroke="var(--pink)" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

/** Error card with a Retry button */
export function ErrorCard({ error, onRetry }) {
  const net = useNet()
  const offline = !net.online
  const network = offline || isNetworkError(error)
  return (
    <div className="sk-error" role="alert">
      <WifiOff />
      <StatusPill tone="red">{offline ? 'You’re offline' : network ? 'Connection issue' : 'Something went wrong'}</StatusPill>
      <p>
        {offline
          ? 'Check your internet. This part will load by itself when you’re back online.'
          : network
            ? 'The connection is too slow or dropped. Try again in a moment.'
            : 'This part couldn’t load. Please try again.'}
      </p>
      {onRetry && (
        <button className="btn btn-pink" onClick={onRetry} data-cursor="Retry">
          Retry ↻
        </button>
      )}
    </div>
  )
}
