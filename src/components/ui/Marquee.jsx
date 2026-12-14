/** Infinite scrolling text band */
export function Marquee({ items, speed = 30, reverse = false, big = false, className = '' }) {
  const row = (
    <div className="marquee-row">
      {items.map((t, i) => (
        <span key={i} className={t === '✦' || t === '◖' ? 'pink' : ''}>
          {t}
        </span>
      ))}
    </div>
  )
  return (
    <div
      className={`marquee ${big ? 'is-big' : ''} ${className}`}
      style={{ '--speed': `${speed}s`, '--dir': reverse ? 'reverse' : 'normal' }}
    >
      <div className="marquee-track">
        {row}
        {row}
        {row}
        {row}
      </div>
    </div>
  )
}
