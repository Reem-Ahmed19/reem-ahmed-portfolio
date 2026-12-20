/**
 * Reem Ahmed logo mark (one pink shape).
 *
 * <Logo />               mark only
 * <Logo withName />      mark + REEM / AHMED
 * On load the outline draws itself, then the shape fills in.
 * Hover: the mark tilts and a light sweep passes over it.
 * Colour: pink by default; set --logo-fill on a parent to change it (the discs use dark).
 */
export const LOGO_D = 'M75.209 45.0423C69.4462 45.0825 63.3279 45.0938 57.2779 45.076C50.6228 45.0565 45.1854 50.416 45.1589 57.0711L45 96.9295L69.1577 96.8747C72.4692 96.8595 82.2972 96.1432 84.5215 98.25C85.6 99.2848 86.2165 100.71 86.2312 102.205C86.2692 105.299 81.5 110 76.5 113L67.4314 117.462C53.6986 124.22 45 138.195 45 153.5C45 153.5 45.0022 175.082 45 185.05H65.2485C68.1419 185.011 72.0754 185.003 75.4497 185.001C77.2551 185 78.9902 184.302 80.2934 183.053L90.153 173.601L112.979 150.727C114.82 148.881 121.423 141.974 123.027 140.856C123.987 140.18 125.163 139.884 126.329 140.024C127.485 140.172 128.52 140.812 129.171 141.779C130.72 144.036 130.202 155.452 130.201 158.836L130.236 185.06L136.71 185.033L182 185L181.907 168.983C181.902 163.873 182.244 157.143 180.942 152.359C179.744 148.083 177.444 144.196 174.277 141.086C167.549 134.367 159.628 133.357 150.588 133.638C147.471 133.735 140.29 134.303 137.939 132.314C133.628 128.668 139.768 123.913 142.368 121.317L162.117 101.618C173.092 90.6795 185.822 81.4517 180.879 63.6592C177.922 53.0167 168.047 45.4745 157.007 45.1415C146.934 44.994 136.817 45.114 126.734 45.0995L75.209 45.0423Z'

export function Logo({ withName = false, size = 40, className = '', animate = true }) {
  return (
    <span className={`logo ${animate ? 'is-anim' : ''} ${className}`} style={{ '--logo-h': `${size}px` }}>
      <svg className="logo-mark" viewBox="41 41 145 148" role="img" aria-label="Reem Ahmed logo">
        <defs>
          <clipPath id="lg-clip"><path d={LOGO_D} /></clipPath>
        </defs>
        <path className="lg-shape" pathLength="1" d={LOGO_D} />
        <g clipPath="url(#lg-clip)">
          <rect className="lg-glint" x="-40" y="30" width="40" height="180" fill="#fff" />
        </g>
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

/** the mark as a path string, for drawing on canvas (3D textures) */
export const LOGO_PATHS = { shape: LOGO_D, viewBox: [41, 41, 145, 148] }
