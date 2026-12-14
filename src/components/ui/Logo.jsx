/**
 * Reem Ahmed — RA monogram.
 * The R's bowl is a disc (pink centre + pink "shine"), its leg runs straight into the A,
 * and the A's crossbar is pink. Same disc idea as the desk, the menu and the transitions.
 *
 * <Logo />               mark only
 * <Logo withName />      mark + REEM / AHMED
 * Hover: the disc shine spins and the crossbar slides.
 */
export function Logo({ withName = false, size = 40, className = '', animate = true }) {
  return (
    <span className={`logo ${animate ? 'is-anim' : ''} ${className}`} style={{ '--logo-h': `${size}px` }}>
      <svg className="logo-mark" viewBox="0 0 150 120" role="img" aria-label="Reem Ahmed logo">
        <g fill="none" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round">
          <path className="lg-stem" pathLength="1" d="M19 21 V97" />
          <circle className="lg-ring" pathLength="1" cx="50" cy="40" r="22" />
          <path className="lg-leg" pathLength="1" d="M52 64 L72 97 L104 14 L136 97" />
        </g>
        <path className="lg-shine" d="M50 18 A22 22 0 0 1 70.67 32.48" fill="none" stroke="var(--pink)" strokeWidth="18" />
        <circle className="lg-dot" cx="50" cy="40" r="5" fill="var(--pink)" />
        <path className="lg-bar" d="M88 70 H120" stroke="var(--pink)" strokeWidth="11" strokeLinecap="round" />
      </svg>
      {withName && (
        <span className="logo-name">
          <span>REEM</span>
          <span className="pink">AHMED</span>
        </span>
      )}
    </span>
  )
}

/** the monogram as one SVG path string set, for drawing on canvas (3D textures) */
export const LOGO_PATHS = {
  stroke: ['M19 21 V97', 'M28 40 A22 22 0 1 0 72 40 A22 22 0 1 0 28 40', 'M52 64 L72 97 L104 14 L136 97'],
  shine: 'M50 18 A22 22 0 0 1 70.67 32.48',
  bar: 'M88 70 H120',
}
