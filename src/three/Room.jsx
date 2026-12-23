import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useStore } from '../store'
import * as THREE from 'three'
import { makeCityTexture, makeDeskTexture, makeLegendTexture, makeNoteTexture, makePadTexture, makeWallTexture, KEY_ROWS } from './textures'
import { Block, Ink, NIGHT, Round, paint, paper } from './ink'
import { ModelSlot } from './ModelSlot'
import { MODELS } from './models.config'

/* ── The wall and the night outside ──────────────────────── */
function Window() {
  const W = 5.6
  const H = 2.3
  const cy = 2.15
  const z = -1.55
  const wallW = 13
  const wallH = 6.5
  const wallY = 2.4
  const tex = useMemo(
    () => ({
      city: makeCityTexture(),
      wall: makeWallTexture([0.5 - W / wallW / 2, 0.5 - (cy + H / 2 - wallY) / wallH, W / wallW, H / wallH]),
    }),
    [],
  )
  useEffect(() => () => Object.values(tex).forEach((t) => t.dispose()), [tex])
  const cord = { color: NIGHT.soft }
  return (
    <group>
      <mesh position={[0, wallY, z]}>
        <planeGeometry args={[wallW, wallH]} />
        <meshStandardMaterial map={tex.wall} emissive="#ffffff" emissiveMap={tex.wall} emissiveIntensity={0.4} alphaTest={0.5} roughness={0.95} />
      </mesh>
      <mesh position={[0, cy, z - 0.6]}>
        <planeGeometry args={[W + 1.4, H + 0.8]} />
        <meshBasicMaterial map={tex.city} toneMapped={false} color="#c4b4ba" />
      </mesh>
      {/* chunky frame, one bar and a sill */}
      <Block args={[W + 0.34, 0.17, 0.2]} r={0.07} position={[0, cy + H / 2 + 0.04, z + 0.06]} color={NIGHT.bodyDark} line={0.018} />
      <Block args={[0.17, H + 0.1, 0.18]} r={0.06} position={[-W / 2 - 0.04, cy, z + 0.05]} color={NIGHT.bodyDark} line={0.018} />
      <Block args={[0.17, H + 0.1, 0.18]} r={0.06} position={[W / 2 + 0.04, cy, z + 0.05]} color={NIGHT.bodyDark} line={0.018} />
      <Block args={[0.13, H, 0.14]} r={0.05} position={[0.3, cy, z + 0.05]} color={NIGHT.bodyDark} line={0.018} />
      <Block args={[W + 0.8, 0.13, 0.42]} r={0.06} position={[0, cy - H / 2 - 0.05, z + 0.17]} color={NIGHT.body} line={0.018} />
      {/* rolled-up blind with a pull ring */}
      <Block args={[W - 0.02, 0.3, 0.06]} r={0.05} position={[0, cy + H / 2 - 0.16, z + 0.13]} color={NIGHT.deep} line={0.016} />
      <Block args={[W - 0.02, 0.07, 0.09]} r={0.03} position={[0, cy + H / 2 - 0.33, z + 0.14]} color={NIGHT.pink} glow={0.12} line={0.016} />
      {[-1.4, 1.9].map((x) => (
        <group key={x} position={[x, cy + H / 2 - 0.55, z + 0.17]}>
          <mesh>
            <cylinderGeometry args={[0.008, 0.008, 0.4]} />
            <meshBasicMaterial {...cord} />
          </mesh>
          <mesh position={[0, -0.25, 0]}>
            <torusGeometry args={[0.05, 0.014, 10, 28]} />
            <meshBasicMaterial {...cord} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

// lamp is off while the computer boots, then flickers on as the camera pulls back
const FLICKER = [[0, 0], [90, 1], [160, 0.1], [260, 0.9], [320, 0.2], [520, 1]]
function lampLevel() {
  const { phase, deskAt } = useStore.getState()
  if (phase === 'boot') return 0.04
  if (!deskAt) return 1
  const ms = performance.now() - deskAt
  let v = 1
  for (const [at, val] of FLICKER) if (ms >= at) v = val
  return v
}

/* ── The pink lamp ───────────────────────────────────────── */
function Lamp() {
  const lampTarget = useMemo(() => new THREE.Object3D(), [])
  const shade = useMemo(
    () => [
      new THREE.CylinderGeometry(0.21, 0.21, 0.92, 36, 1, true, 0, Math.PI),
      new THREE.CylinderGeometry(0.226, 0.226, 0.952, 36, 1, false, -0.05, Math.PI + 0.1),
    ],
    [],
  )
  const spot = useRef()
  const point = useRef()
  const bulb = useRef()
  const skin = useRef()
  useFrame(() => {
    const k = lampLevel()
    if (spot.current) spot.current.intensity = 15 * k
    if (point.current) point.current.intensity = 1.3 * k
    if (skin.current) skin.current.emissiveIntensity = 0.12 + 0.34 * k
    if (bulb.current) bulb.current.color.set('#ffe2bd').multiplyScalar(0.15 + 0.85 * k)
  })
  return (
    <group>
      <Round args={[0.27, 0.31, 0.09]} position={[0, 0.05, 0]} color={NIGHT.body} line={0.015} />
      <Round args={[0.09, 0.11, 0.05]} position={[0, 0.12, 0]} color={NIGHT.hot} />
      <Round args={[0.036, 0.036, 0.96]} sides={16} position={[0, 0.58, 0]} color={NIGHT.bodyDark} />
      <Round args={[0.03, 0.03, 0.36]} sides={16} position={[0.15, 1.07, 0.05]} rotation={[0, 0, -1.2]} color={NIGHT.bodyDark} />
      <mesh position={[0, 1.03, 0.02]} castShadow material={paint(NIGHT.hot)}>
        <sphereGeometry args={[0.062, 20, 16]} />
      </mesh>
      <group position={[0.35, 1.08, 0.1]} rotation={[0, 0, -0.05]}>
        <group rotation={[0, 0, Math.PI / 2]}>
          <mesh geometry={shade[0]} castShadow>
            <meshStandardMaterial ref={skin} color={NIGHT.pink} emissive={NIGHT.hot} emissiveIntensity={0.4} side={THREE.DoubleSide} roughness={0.7} />
          </mesh>
          <Ink geometry={shade[1]} />
        </group>
        <mesh position={[0, -0.04, 0]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.05, 0.5, 6, 16]} />
          <meshBasicMaterial ref={bulb} color="#ffe2bd" toneMapped={false} />
        </mesh>
        {/* pull chain */}
        <mesh position={[0.32, -0.16, 0.05]}>
          <cylinderGeometry args={[0.005, 0.005, 0.24]} />
          <meshBasicMaterial color={NIGHT.soft} />
        </mesh>
        <mesh position={[0.32, -0.3, 0.05]} material={paint(NIGHT.sun, 0.35)}>
          <sphereGeometry args={[0.028, 16, 12]} />
        </mesh>
        <primitive object={lampTarget} position={[0.6, -1.2, 0.6]} />
        <spotLight
          ref={spot}
          target={lampTarget}
          position={[0, -0.05, 0]}
          angle={1.0}
          penumbra={0.9}
          intensity={15}
          distance={6}
          decay={1.6}
          color="#ffc4a8"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
        />
        <pointLight ref={point} position={[0, -0.15, 0.1]} intensity={1.3} distance={3} decay={2} color={NIGHT.pink} />
      </group>
    </group>
  )
}

/* ── Chunky keyboard, the same keys as the buttons of the site ── */
const HOT = { R: 1, E: 1, M: 1 } // her name lights up: R E E M
function Keyboard() {
  const { keys, legend } = useMemo(() => {
    const keys = []
    const spots = []
    KEY_ROWS.forEach((row, r) => {
      const n = [...row].length
      const step = 1.6 / n
      ;[...row].forEach((text, i) => {
        const x = -0.8 + step * (i + 0.5)
        const z = -0.225 + r * 0.115
        const edge = i === 0 || i === n - 1
        const tone = HOT[text] ? 2 : edge ? 1 : 0
        keys.push({ x, z, w: step - 0.016, tone })
        spots.push({ x, z, text, color: tone === 2 ? NIGHT.ink : tone === 1 ? '#ffd3d0' : '#ff98a2' })
      })
    })
    return { keys, legend: makeLegendTexture(spots, 1.7, 0.64) }
  }, [])
  useEffect(() => () => legend.dispose(), [legend])
  const tones = [NIGHT.deep, NIGHT.body, NIGHT.pink]
  return (
    <group rotation={[0.06, 0, 0]}>
      <Block flat args={[1.76, 0.7, 0.075]} r={0.08} soft={0.02} line={0.016} position={[0, 0.04, 0.01]} color={NIGHT.body} />
      <Block flat args={[1.65, 0.6, 0.012]} r={0.045} soft={0.004} line={0} position={[0, 0.079, 0.0]} color={NIGHT.hole} cast={false} />
      {keys.map((k, i) => (
        <Block key={i} flat args={[k.w, 0.098, 0.05]} r={0.02} soft={0.01} line={0} position={[k.x, 0.105, k.z]} color={tones[k.tone]} glow={k.tone === 2 ? 0.3 : 0.24} cast={false} />
      ))}
      <Block flat args={[0.26, 0.098, 0.05]} r={0.02} soft={0.01} line={0} position={[-0.67, 0.105, 0.235]} color={NIGHT.body} />
      <Block flat args={[0.94, 0.098, 0.05]} r={0.02} soft={0.01} line={0} position={[-0.055, 0.105, 0.235]} color={NIGHT.hot} />
      <Block flat args={[0.37, 0.098, 0.05]} r={0.02} soft={0.01} line={0} position={[0.615, 0.105, 0.235]} color={NIGHT.body} />
      <mesh position={[0, 0.1315, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.7, 0.64]} />
        <meshBasicMaterial map={legend} transparent depthWrite={false} />
      </mesh>
    </group>
  )
}

/* ── A speaker with a face ───────────────────────────────── */
function Speaker({ position }) {
  const cone = useRef()
  useFrame(({ clock }) => {
    const b = Math.max(0, Math.sin(clock.elapsedTime * 5.2)) ** 6
    if (cone.current) cone.current.scale.setScalar(1 + b * 0.07)
  })
  const Disk = ({ r, z, color, glow = 0.2, ...rest }) => (
    <mesh position={[0, 0, z]} material={paint(color, glow)} {...rest}>
      <circleGeometry args={[r, 40]} />
    </mesh>
  )
  return (
    <group position={position} rotation={[0, 0.12, 0]}>
      <Block args={[0.34, 0.54, 0.3]} r={0.07} soft={0.02} position={[0, 0.275, 0]} color={NIGHT.body} line={0.015} />
      <group position={[0, 0.2, 0.152]}>
        <Disk r={0.127} z={0} color={NIGHT.ink} />
        <Disk r={0.114} z={0.002} color={NIGHT.pink} />
        <Disk r={0.09} z={0.004} color={NIGHT.ink} />
        <group ref={cone}>
          <Disk r={0.081} z={0.006} color={NIGHT.deep} />
          <Disk r={0.036} z={0.008} color={NIGHT.hot} />
        </group>
      </group>
      <group position={[0, 0.42, 0.152]}>
        <Disk r={0.066} z={0} color={NIGHT.ink} />
        <Disk r={0.056} z={0.002} color={NIGHT.deep} />
        <Disk r={0.022} z={0.004} color={NIGHT.pink} />
      </group>
      {[-0.11, 0.11].map((x) => (
        <Round key={x} args={[0.03, 0.034, 0.03]} sides={16} position={[x, 0.005, 0.08]} color={NIGHT.ink} line={0} />
      ))}
    </group>
  )
}

function Mouse() {
  const egg = useMemo(() => [new THREE.SphereGeometry(0.13, 32, 20), new THREE.SphereGeometry(0.142, 32, 20)], [])
  const cable = useMemo(
    () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.02, -0.12], [0.019, -0.03, -0.295], [0.204, -0.03, -0.492], [0.416, -0.03, -0.712], [0.742, -0.03, -0.999]].map((p) => new THREE.Vector3(...p))), 40, 0.011, 8),
    [],
  )
  const line = <meshBasicMaterial color={NIGHT.ink} />
  return (
    <group position={[1.4, 0.05, 1.06]} rotation={[0, 0.85, 0]} scale={1.15}>
      <group scale={[0.72, 0.5, 1.1]}>
        <mesh geometry={egg[0]} castShadow material={paint(NIGHT.pink, 0.22)} />
        <Ink geometry={egg[1]} />
        {/* the two buttons */}
        <mesh position={[0, 0, -0.012]}>
          <torusGeometry args={[0.13, 0.006, 6, 40, Math.PI]} />
          {line}
        </mesh>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.13, 0.006, 6, 30, Math.PI / 2]} />
          {line}
        </mesh>
      </group>
      <mesh position={[0, 0.064, -0.05]} rotation={[Math.PI / 2, 0, 0]} material={paint(NIGHT.hot, 0.35)}>
        <capsuleGeometry args={[0.013, 0.03, 4, 12]} />
      </mesh>
      <mesh geometry={cable} material={paint(NIGHT.pink, 0.1)} />
    </group>
  )
}

/* ── Her sketchbook with a big pencil ────────────────────── */
function Notebook() {
  const page = useMemo(() => makeNoteTexture(), [])
  const mat = useMemo(() => [paper(page, 0.34), paint('#6b4351'), paint('#6b4351')], [page])
  useEffect(() => () => page.dispose(), [page])
  return (
    <group position={[-2.35, 0, 0.85]} rotation={[0, 0.25, 0]}>
      <Block flat args={[1.0, 1.2, 0.035]} r={0.06} position={[0, 0.02, 0]} color={NIGHT.hot} line={0.015} />
      <Block flat args={[0.92, 1.12, 0.045]} r={0.045} position={[0.015, 0.058, 0]} material={mat} line={0.008} />
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} position={[-0.455, 0.062, -0.48 + i * 0.12]} rotation={[0, 0, 0]}>
          <torusGeometry args={[0.046, 0.011, 8, 20]} />
          <meshStandardMaterial color={NIGHT.pink} emissive={NIGHT.pink} emissiveIntensity={0.15} roughness={0.5} />
        </mesh>
      ))}
      <group position={[0.2, 0.118, 0.3]} rotation={[Math.PI / 2, 0, 0.75]}>
        <Round args={[0.036, 0.036, 0.62]} sides={6} position={[0, 0, 0]} color={NIGHT.sun} glow={0.12} line={0.009} />
        <Round args={[0.037, 0.037, 0.05]} sides={18} position={[0, -0.33, 0]} color={NIGHT.soft} line={0.009} />
        <Round args={[0.037, 0.035, 0.07]} sides={18} position={[0, -0.39, 0]} color={NIGHT.hot} line={0.009} />
        <Round args={[0.007, 0.036, 0.1]} sides={18} position={[0, 0.36, 0]} color="#e0b295" line={0.009} />
        <Round args={[0.001, 0.012, 0.035]} sides={12} position={[0, 0.405, 0]} color={NIGHT.ink} line={0} />
      </group>
    </group>
  )
}

/* ── The desk is a cutting mat ───────────────────────────── */
function Desk() {
  const tex = useMemo(() => ({ mat: makeDeskTexture(), pad: makePadTexture() }), [])
  const mats = useMemo(
    () => ({
      mat: [paper(tex.mat, 0.42), paint(NIGHT.bodyDark), paint(NIGHT.ink)],
      pad: [paper(tex.pad, 0.4), paint(NIGHT.hot), paint(NIGHT.ink)],
    }),
    [tex],
  )
  useEffect(() => () => Object.values(tex).forEach((t) => t.dispose()), [tex])
  return (
    <group>
      <Block flat args={[8.4, 3.4, 0.14]} r={0.12} soft={0.03} line={0.02} position={[0.3, -0.07, 0]} material={mats.mat} cast={false} />
      <Block args={[8.1, 0.5, 0.06]} r={0.05} line={0.02} position={[0.3, -0.42, 1.6]} color={NIGHT.deep} cast={false} />
      <Block flat args={[0.8, 0.64, 0.018]} r={0.07} soft={0.006} position={[1.35, 0.01, 1.05]} material={mats.pad} cast={false} />
    </group>
  )
}

export function Room() {
  return (
    <group>
      <Desk />
      <Window />

      <ModelSlot cfg={MODELS.lamp} fallback={<group position={[-1.95, 0, -0.55]} rotation={[0, 0.5, 0]}><Lamp /></group>} />
      <ModelSlot cfg={MODELS.keyboard} fallback={<group position={[0, 0.0, 1.05]}><Keyboard /></group>} />

      <Speaker position={[-1.25, 0, -0.35]} />
      <Mouse />
      <Notebook />
    </group>
  )
}
