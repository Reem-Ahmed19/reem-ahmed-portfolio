import { useMemo } from 'react'
import * as THREE from 'three'

// ─────────────────────────────────────────────────────────────
//  The drawing kit of the desk: soft shapes with an ink line
//  around them, like the VR room, in night colours.
// ─────────────────────────────────────────────────────────────
export const NIGHT = {
  ink: '#0b0508',
  wall: '#24121b',
  wallDot: '#3d1f2e',
  desk: '#3b1a28',
  deskLine: '#7a3a52',
  body: '#8a5160', // the computer
  bodyDark: '#643a47',
  deep: '#341d28',
  hole: '#160a10',
  pink: '#ff98a2',
  hot: '#ff5f73',
  paper: '#ffe9e4',
  soft: '#d99aa3',
  sun: '#f2c063',
}

/**
 * A soft slab with round corners, like the things in the VR room.
 * Material 0 is the front, 1 the edge, 2 the back. `grow` makes it bigger for the ink line around it.
 */
export function slab(w, h, d, r, soft = 0.012, grow = 0) {
  w += grow * 2
  h += grow * 2
  d += grow * 2
  r += grow
  const N = 7 // points per corner
  const loop = (inset) => {
    const out = []
    const rr = r - inset
    ;[[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([sx, sy], q) => {
      for (let k = 0; k < N; k++) {
        const a = (q + k / (N - 1)) * (Math.PI / 2)
        out.push([sx * (w / 2 - r) + Math.cos(a) * rr, sy * (h / 2 - r) + Math.sin(a) * rr, Math.cos(a), Math.sin(a)])
      }
    })
    return out
  }
  const pos = []
  const nor = []
  const uv = []
  const groups = []
  const push = (p, n) => {
    pos.push(...p)
    nor.push(...n)
    uv.push(n[2] === -1 ? 0.5 - p[0] / w : p[0] / w + 0.5, p[1] / h + 0.5) // the back reads the right way round
  }
  const cap = (z, dir) => {
    const L = loop(soft)
    const from = pos.length / 3
    for (let i = 1; i < L.length - 1; i++) {
      const t = dir > 0 ? [0, i, i + 1] : [0, i + 1, i]
      t.forEach((k) => push([L[k][0], L[k][1], z], [0, 0, dir]))
    }
    return [from, pos.length / 3 - from]
  }
  groups.push(cap(d / 2, 1))
  const from = pos.length / 3
  // front edge → side → back edge, rounded
  const steps = []
  for (let k = 0; k <= 3; k++) steps.push([soft * (1 - Math.sin((k / 3) * (Math.PI / 2))), d / 2 - soft * (1 - Math.cos((k / 3) * (Math.PI / 2))), 1 - k / 3])
  for (let k = 0; k <= 3; k++) steps.push([soft * (1 - Math.cos((k / 3) * (Math.PI / 2))), -d / 2 + soft * (1 - Math.sin((k / 3) * (Math.PI / 2))), -k / 3])
  for (let s = 0; s < steps.length - 1; s++) {
    const [A, B] = [loop(steps[s][0]), loop(steps[s + 1][0])]
    for (let i = 0; i < A.length; i++) {
      const j = (i + 1) % A.length
      const v = (P, k, st) => {
        const nz = st[2]
        const f = Math.sqrt(Math.max(0, 1 - nz * nz))
        push([P[k][0], P[k][1], st[1]], [P[k][2] * f, P[k][3] * f, nz])
      }
      v(A, i, steps[s]); v(B, i, steps[s + 1]); v(B, j, steps[s + 1])
      v(A, i, steps[s]); v(B, j, steps[s + 1]); v(A, j, steps[s])
    }
  }
  groups.push([from, pos.length / 3 - from])
  groups.push(cap(-d / 2, -1))
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3))
  geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3))
  geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2))
  groups.forEach(([a, n], i) => geo.addGroup(a, n, i))
  return geo
}

const paints = new Map()
/** flat paint, lit by the lamp, with a little light of its own so it stays readable at night */
export function paint(color, glow = 0.2) {
  const key = color + glow
  if (!paints.has(key)) paints.set(key, new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: glow, roughness: 0.72 }))
  return paints.get(key)
}
/** the same, printed with a picture */
export const paper = (map, glow = 0.3, more) =>
  new THREE.MeshStandardMaterial({ map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: glow, roughness: 0.75, ...more })

const nohit = () => null

/** the outline: the same shape a little bigger, seen from the inside */
export function Ink({ geometry }) {
  return (
    <mesh geometry={geometry} raycast={nohit}>
      <meshBasicMaterial color={NIGHT.ink} side={THREE.BackSide} />
    </mesh>
  )
}

/** a soft box. `flat` lays it down: args are then width, depth, thickness */
export function Block({ args, r = 0.04, soft = 0.012, line = 0.012, color = NIGHT.body, glow, material, flat, position, rotation = [0, 0, 0], cast = true, children }) {
  const [w, h, d] = args
  const geo = useMemo(() => [slab(w, h, d, r, soft), line ? slab(w, h, d, r, soft, line) : null], [w, h, d, r, soft, line])
  return (
    <group position={position} rotation={rotation}>
      <group rotation={flat ? [-Math.PI / 2, 0, 0] : [0, 0, 0]}>
        <mesh geometry={geo[0]} material={material || paint(color, glow)} castShadow={cast} receiveShadow />
        {geo[1] && <Ink geometry={geo[1]} />}
        {children}
      </group>
    </group>
  )
}

/** a round thing: top radius, bottom radius, height */
export function Round({ args: [a, b, h], sides = 36, open = false, line = 0.012, color = NIGHT.body, glow, material, position, rotation, cast = true }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh material={material || paint(color, glow)} castShadow={cast} receiveShadow>
        <cylinderGeometry args={[a, b, h, sides, 1, open]} />
      </mesh>
      {line > 0 && (
        <mesh raycast={nohit}>
          <cylinderGeometry args={[a + line, b + line, h + line * 2, sides, 1, open]} />
          <meshBasicMaterial color={NIGHT.ink} side={THREE.BackSide} />
        </mesh>
      )}
    </group>
  )
}
