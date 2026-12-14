import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import './folder.css'

// four glass styles, cycled per folder: frosted, smoked, ribbed, tinted
export const VARIANTS = ['frost', 'smoke', 'ribbed', 'blush']

// generative "image file" art in the site palette (used until you add real covers)
const ARTS = [
  'linear-gradient(125deg, #1a1a1a 0%, #ff98a2 38%, #fff3f4 55%, #ff6f82 78%, #2a1215 100%)',
  'conic-gradient(from 210deg at 30% 65%, #0d0d0d, #ff98a2, #efefef, #ff7d8e, #0d0d0d)',
  'radial-gradient(circle at 25% 30%, #fff 0 8%, transparent 30%), radial-gradient(circle at 75% 70%, #ff98a2 0 10%, transparent 45%), linear-gradient(160deg, #3a3a3a, #0b0b0b)',
  'repeating-linear-gradient(115deg, #ff98a2 0 14px, #efefef 14px 26px, #151515 26px 36px)',
  'radial-gradient(120% 90% at 0% 100%, #ff98a2 0 30%, transparent 60%), radial-gradient(120% 90% at 100% 0%, #c8c8c8 0 25%, transparent 55%), #111',
  'linear-gradient(200deg, #efefef 0%, #ffd2d7 30%, #ff98a2 55%, #6b2f37 85%, #111 100%)',
]
const hash = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)

// where each file sits inside the folder (percent of the folder box)
const SLOTS = [
  { left: 7, top: 4, w: 58, h: 40, r: -1.5 }, // back left  (image)
  { left: 38, top: 11, w: 56, h: 40, r: 1.8 }, // back right (image)
  { left: 8, top: 22, w: 56, h: 34, r: -0.5 }, // front left (document)
  { left: 37, top: 28, w: 54, h: 33, r: 1 }, // front right (image)
]

/** The 4 "files" shown in a folder, built from its projects */
function makeFiles(category, projects) {
  const imgs = projects.slice(0, 3).map((p) => ({
    kind: 'img',
    name: `${p.slug}.png`,
    src: p.cover_url,
    art: ARTS[hash(p.slug) % ARTS.length],
  }))
  // folders always look full: top up with "working files" when there are few projects
  const short = category.slug.split('-')[0]
  const extras = [`${short}_moodboard.png`, `sketch_01.png`, `${short}_final.png`]
  let k = 0
  while (imgs.length < 3) {
    const name = extras[k++]
    imgs.push({ kind: 'img', name, src: null, art: ARTS[(hash(category.slug) + k * 2) % ARTS.length] })
  }
  return [
    { ...imgs[0], slot: 0 },
    { ...imgs[1], slot: 1 },
    { kind: 'doc', name: `${short}_brief.pdf`, slot: 2 },
    { ...imgs[2], slot: 3 },
  ]
}

function FileCard({ f }) {
  const s = SLOTS[f.slot]
  const style = { left: `${s.left}%`, top: `${s.top}%`, width: `${s.w}%`, height: `${s.h}%`, '--r': `${s.r}deg` }
  if (f.kind === 'doc') {
    return (
      <div className="f-file f-doc" style={style}>
        <span className="f-doc-row">
          <i className="f-doc-ico" />
          <b>{f.name}</b>
        </span>
        <span className="f-line" />
        <span className="f-line short" />
      </div>
    )
  }
  return (
    <div className="f-file f-img" style={{ ...style, backgroundImage: f.src ? `url(${f.src})` : f.art }}>
      <span className="f-chip">{f.name}</span>
    </div>
  )
}

/**
 * A frosted-glass folder holding a category's projects as files.
 * It is only the look, the scroll animations live in folderScroll.js,
 * which moves the files and keeps the count + dots in sync.
 */
export function Folder({ category, projects = [], index = 0, variant, to, size = 'md' }) {
  const v = variant || VARIANTS[index % VARIANTS.length]
  const files = useMemo(() => makeFiles(category, projects), [category, projects])
  const total = projects.length
  const Tag = to ? Link : 'div'
  return (
    <Tag
      to={to}
      className={`folder v-${v} size-${size}`}
      data-total={total}
      data-seed={index * 1.3}
      data-cursor={to ? 'Open' : undefined}
      aria-label={to ? `Open folder ${category.title}, ${total} projects` : undefined}
    >
      <div className="f-body">
        <span className="f-tab" />
        <span className="f-back" />
        <div className="f-files">
          {files.map((f) => (
            <FileCard key={f.name + f.slot} f={f} />
          ))}
        </div>
        <div className="f-front">
          <span className="f-glare" />
          <div className="f-info">
            <strong className="f-title">{category.title}</strong>
            <span className="f-count">
              <span className="f-count-n">{total}</span> {total === 1 ? 'project' : 'projects'}
            </span>
          </div>
          <span className="f-dots" aria-hidden>
            <i className="on" />
            <i className="on" />
            <i className="on" />
            <i className="on" />
          </span>
        </div>
      </div>
    </Tag>
  )
}
