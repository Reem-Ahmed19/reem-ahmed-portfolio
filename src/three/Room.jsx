import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useStore } from '../store'
import * as THREE from 'three'
import { PALETTE } from '../theme'
import { makeCityTexture } from './textures'
import { ModelSlot } from './ModelSlot'
import { MODELS } from './models.config'

const wall = new THREE.MeshStandardMaterial({ color: '#0e0c0d', roughness: 0.95 })
const wood = new THREE.MeshStandardMaterial({ color: '#17110f', roughness: 0.32, metalness: 0.15 })
const frame = new THREE.MeshStandardMaterial({ color: '#080808', roughness: 0.6 })
const plastic = new THREE.MeshStandardMaterial({ color: PALETTE.plastic, roughness: 0.6 })
const keyMat = new THREE.MeshStandardMaterial({ color: '#dcd7cf', roughness: 0.55 })
const metal = new THREE.MeshStandardMaterial({ color: '#2b2b2b', roughness: 0.35, metalness: 0.8 })
const slat = new THREE.MeshStandardMaterial({ color: '#141212', roughness: 0.8 })
const padMat = new THREE.MeshStandardMaterial({ color: '#1b1b1b', roughness: 0.95 })
const paperMat = new THREE.MeshStandardMaterial({ color: PALETTE.white, roughness: 0.9 })
const pinkMat = new THREE.MeshStandardMaterial({ color: PALETTE.pink, roughness: 0.4, metalness: 0.2 })

function Box({ args, position, rotation, material, cast = true }) {
  return (
    <mesh position={position} rotation={rotation} material={material} castShadow={cast} receiveShadow>
      <boxGeometry args={args} />
    </mesh>
  )
}

function Window() {
  const city = useMemo(() => makeCityTexture(), [])
  const W = 5.6
  const H = 2.3
  const cy = 2.15
  const z = -1.55
  return (
    <group>
      {/* wall with a window hole made of 4 panels */}
      <Box args={[14, 4, 0.2]} position={[0, cy + H / 2 + 2, z]} material={wall} cast={false} />
      <Box args={[14, 2, 0.2]} position={[0, cy - H / 2 - 1, z]} material={wall} cast={false} />
      <Box args={[4, H, 0.2]} position={[-W / 2 - 2, cy, z]} material={wall} cast={false} />
      <Box args={[4, H, 0.2]} position={[W / 2 + 2, cy, z]} material={wall} cast={false} />
      {/* the city */}
      <mesh position={[0, cy, z - 0.6]}>
        <planeGeometry args={[W + 1.4, H + 0.8]} />
        <meshBasicMaterial map={city} toneMapped={false} color="#bfb4b6" />
      </mesh>
      {/* frame + mullion + sill */}
      <Box args={[W + 0.16, 0.1, 0.24]} position={[0, cy + H / 2, z + 0.02]} material={frame} />
      <Box args={[W + 0.16, 0.1, 0.24]} position={[0, cy - H / 2, z + 0.02]} material={frame} />
      <Box args={[0.1, H, 0.24]} position={[-W / 2, cy, z + 0.02]} material={frame} />
      <Box args={[0.1, H, 0.24]} position={[W / 2, cy, z + 0.02]} material={frame} />
      <Box args={[0.12, H, 0.2]} position={[0.3, cy, z + 0.02]} material={frame} />
      <Box args={[W + 0.6, 0.06, 0.4]} position={[0, cy - H / 2 - 0.05, z + 0.15]} material={frame} />
      {/* half-raised blinds */}
      {Array.from({ length: 9 }).map((_, i) => (
        <Box
          key={i}
          args={[W - 0.1, 0.025, 0.07]}
          position={[0, cy + H / 2 - 0.08 - i * 0.065, z + 0.12]}
          rotation={[0.9, 0, 0]}
          material={slat}
          cast={false}
        />
      ))}
      {/* blind cords */}
      {[-1.4, 1.9].map((x) => (
        <mesh key={x} position={[x, cy + 0.1, z + 0.18]}>
          <cylinderGeometry args={[0.004, 0.004, 1.4]} />
          <meshBasicMaterial color="#3a3536" />
        </mesh>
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

function Lamp() {
  const lampTarget = useMemo(() => new THREE.Object3D(), [])
  const spot = useRef()
  const point = useRef()
  const bulb = useRef()
  useFrame(() => {
    const k = lampLevel()
    if (spot.current) spot.current.intensity = 18 * k
    if (point.current) point.current.intensity = 1.6 * k
    if (bulb.current) bulb.current.color.setScalar(0.15 + 0.85 * k).multiply(new THREE.Color('#fff1e6'))
  })
  return (
    <group>
      <mesh position={[0, 0.03, 0]} material={metal} castShadow>
        <cylinderGeometry args={[0.28, 0.32, 0.06, 32]} />
      </mesh>
      <mesh position={[0, 0.55, 0]} material={metal} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 1.0, 12]} />
      </mesh>
      <mesh position={[0.15, 1.05, 0.05]} rotation={[0, 0, -1.2]} material={metal}>
        <cylinderGeometry args={[0.02, 0.02, 0.36, 12]} />
      </mesh>
      {/* pink banker's-lamp shade */}
      <group position={[0.35, 1.08, 0.1]} rotation={[0, 0, -0.05]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.2, 0.2, 0.9, 32, 1, true, 0, Math.PI]} />
          <meshStandardMaterial color={PALETTE.pink} side={THREE.DoubleSide} roughness={0.25} metalness={0.1} />
        </mesh>
        {/* glowing bulb inside */}
        <mesh position={[0, -0.04, 0]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.05, 0.5, 6, 16]} />
          <meshBasicMaterial ref={bulb} color="#fff1e6" toneMapped={false} />
        </mesh>
        <primitive object={lampTarget} position={[0.6, -1.2, 0.6]} />
        <spotLight
          ref={spot}
          target={lampTarget}
          position={[0, -0.05, 0]}
          angle={1.0}
          penumbra={0.9}
          intensity={18}
          distance={6}
          decay={1.6}
          color="#ffc4b8"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
        />
        <pointLight ref={point} position={[0, -0.15, 0.1]} intensity={1.6} distance={3} decay={2} color={PALETTE.pink} />
      </group>
    </group>
  )
}

function Keyboard() {
  const keys = useMemo(() => {
    const out = []
    for (let r = 0; r < 5; r++)
      for (let c = 0; c < 15; c++) {
        if (r === 4 && c > 3 && c < 11) continue
        out.push([-0.72 + c * 0.1, r])
      }
    return out
  }, [])
  return (
    <group rotation={[0.06, 0, 0]}>
      <Box args={[1.65, 0.06, 0.55]} position={[0, 0.03, 0]} material={plastic} />
      {keys.map(([x, r], i) => (
        <Box key={i} args={[0.085, 0.035, 0.085]} position={[x, 0.075, -0.2 + r * 0.095]} material={keyMat} />
      ))}
      <Box args={[0.66, 0.035, 0.085]} position={[0.02, 0.075, -0.2 + 4 * 0.095]} material={keyMat} />
    </group>
  )
}

function Speaker({ position }) {
  return (
    <group position={position}>
      <Box args={[0.3, 0.5, 0.3]} position={[0, 0.25, 0]} material={plastic} />
      <mesh position={[0, 0.3, 0.151]}>
        <circleGeometry args={[0.1, 32]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.12, 0.151]}>
        <circleGeometry args={[0.04, 24]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
      </mesh>
    </group>
  )
}

export function Room() {
  return (
    <group>
      {/* desk */}
      <Box args={[8.4, 0.14, 3.4]} position={[0.3, -0.07, 0]} material={wood} />
      <Box args={[8.4, 0.5, 0.06]} position={[0.3, -0.35, 1.7]} material={wood} cast={false} />
      {/* back wall below the window */}
      <Box args={[14, 6, 0.1]} position={[0, -2, -1.75]} material={wall} cast={false} />

      <Window />

      <ModelSlot cfg={MODELS.lamp} fallback={<group position={[-1.95, 0, -0.55]} rotation={[0, 0.5, 0]}><Lamp /></group>} />
      <ModelSlot cfg={MODELS.keyboard} fallback={<group position={[0, 0.0, 1.05]}><Keyboard /></group>} />

      <Speaker position={[-1.25, 0, -0.35]} />

      {/* mouse pad + mouse */}
      <Box args={[0.75, 0.012, 0.6]} position={[1.35, 0.006, 1.05]} material={padMat} cast={false} />
      <Box args={[0.75, 0.014, 0.04]} position={[1.35, 0.007, 1.33]} material={pinkMat} cast={false} />
      <mesh position={[1.38, 0.045, 1.02]} castShadow material={plastic} scale={[0.6, 0.35, 1]}>
        <sphereGeometry args={[0.13, 24, 16]} />
      </mesh>

      {/* notebook + pen */}
      <group position={[-2.35, 0, 0.85]} rotation={[0, 0.25, 0]}>
        <Box args={[0.9, 0.06, 1.1]} position={[0, 0.03, 0]} material={paperMat} />
        <Box args={[0.06, 0.065, 1.1]} position={[-0.42, 0.033, 0]} material={pinkMat} />
        <mesh position={[0.62, 0.02, 0.1]} rotation={[Math.PI / 2, 0, 0.4]} material={metal} castShadow>
          <cylinderGeometry args={[0.018, 0.018, 0.6, 12]} />
        </mesh>
      </group>
    </group>
  )
}
