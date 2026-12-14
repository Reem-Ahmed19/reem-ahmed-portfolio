import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useStore } from '../store'
import { PALETTE, FONTS } from '../theme'
import { SCREEN, DRIVE, TRAY } from './layout'
import { discAnim, trayOpen } from './anim'
import { drawScreen, SCREEN_PX } from './screenDraw'
import { makeLabelTexture, makeBrandTexture } from './textures'
import { ModelSlot } from './ModelSlot'
import { MODELS } from './models.config'

const plastic = new THREE.MeshStandardMaterial({ color: PALETTE.plastic, roughness: 0.62, metalness: 0 })
const plasticDark = new THREE.MeshStandardMaterial({ color: '#cfcac1', roughness: 0.7 })
const black = new THREE.MeshStandardMaterial({ color: '#0b0b0b', roughness: 0.5 })

function Box({ args, position, material = plastic, rotation, cast = true }) {
  return (
    <mesh position={position} rotation={rotation} material={material} castShadow={cast} receiveShadow>
      <boxGeometry args={args} />
    </mesh>
  )
}

/* ── The animated CRT screen ─────────────────────────────── */
function Screen() {
  const canvas = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = SCREEN_PX.w
    c.height = SCREEN_PX.h
    return c
  }, [])
  const ctx = useMemo(() => canvas.getContext('2d'), [canvas])
  const tex = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  }, [canvas])
  const light = useRef()
  const phaseStart = useRef({ phase: null, t: 0 })
  const acc = useRef(1)
  const readyStart = useRef(0)

  useFrame((state, dt) => {
    const { phase, selected, bootStart, categories } = useStore.getState()
    const t = state.clock.elapsedTime
    if (phaseStart.current.phase !== phase) {
      if (phase === 'ready') readyStart.current = t
      phaseStart.current = { phase, t }
    }
    acc.current += dt
    if (acc.current < 1 / 30) return // redraw at ~30fps, plenty for a CRT
    acc.current = 0
    drawScreen(ctx, {
      phase,
      t,
      phaseT: t - phaseStart.current.t,
      readyT: t - readyStart.current,
      boot: Math.min(1, (performance.now() - bootStart) / 2600),
      cat: categories.find((c) => c.slug === selected),
      count: categories.length,
    })
    tex.needsUpdate = true
    if (light.current) {
      const target = phase === 'reading' ? 2.2 + Math.random() * 1.2 : phase === 'ready' ? 2.6 : 1.8
      light.current.intensity += (target - light.current.intensity) * 0.2
      light.current.color.set(phase === 'ready' || phase === 'zoom' ? PALETTE.pink : '#f4ecf0')
    }
  })

  return (
    <group position={SCREEN.center}>
      <mesh>
        <planeGeometry args={[SCREEN.width, SCREEN.height]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      {/* glass reflection sheen */}
      <mesh position={[0, 0, 0.004]}>
        <planeGeometry args={[SCREEN.width, SCREEN.height]} />
        <meshPhysicalMaterial transparent opacity={0.08} roughness={0.05} metalness={0} color="#ffffff" />
      </mesh>
      <pointLight ref={light} position={[0, 0, 0.6]} intensity={1.8} distance={4} decay={2} color="#f4ecf0" />
    </group>
  )
}

/* ── The CD tray that slides out of the drive ───────────── */
function Tray() {
  const ref = useRef()
  const led = useRef()
  useFrame(({ clock }) => {
    const { phase } = useStore.getState()
    const open = trayOpen(phase, discAnim.t)
    ref.current.position.z = DRIVE.slot.z - TRAY.depth / 2 + open * 0.62
    if (led.current) {
      const busy = phase === 'insert' || phase === 'reading' || phase === 'eject'
      led.current.emissiveIntensity = busy ? (Math.sin(clock.elapsedTime * 22) > 0 ? 5 : 0.3) : 1.6
    }
  })
  return (
    <group ref={ref} position={[DRIVE.slot.x, DRIVE.slot.y, DRIVE.slot.z - TRAY.depth / 2]}>
      <mesh position={[0, -0.004, 0]} castShadow receiveShadow>
        <boxGeometry args={[TRAY.width, 0.018, TRAY.depth]} />
        <meshStandardMaterial color="#161616" roughness={0.55} />
      </mesh>
      {/* disc-shaped recess */}
      <mesh position={[0, 0.0055, 0.0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.305, 48]} />
        <meshStandardMaterial color="#0b0b0b" roughness={0.3} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.006, 0.0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.04, 0.06, 32]} />
        <meshStandardMaterial color="#2a2a2a" />
      </mesh>
      {/* front plate (flush with the computer when closed) */}
      <mesh position={[0, 0, TRAY.depth / 2 - 0.006]} material={plastic} castShadow>
        <boxGeometry args={[0.66, 0.046, 0.02]} />
      </mesh>
      <mesh ref={led} position={[-0.27, 0, TRAY.depth / 2 + 0.005]}>
        <boxGeometry args={[0.03, 0.01, 0.006]} />
        <meshStandardMaterial color={PALETTE.pink} emissive={PALETTE.pink} emissiveIntensity={1.6} toneMapped={false} />
      </mesh>
      <mesh position={[0.27, 0, TRAY.depth / 2 + 0.005]} material={plasticDark}>
        <boxGeometry args={[0.05, 0.02, 0.008]} />
      </mesh>
    </group>
  )
}

/* ── Built-in retro computer (used when no GLB is set) ───── */
function BuiltInComputer() {
  const labels = useMemo(
    () => ({
      brand: makeBrandTexture(),
      note: makeLabelTexture('hi :)', {
        w: 256,
        h: 256,
        bg: PALETTE.pink,
        fg: '#1a1a1a',
        font: `500 63px ${FONTS.label}`,
      }),
      chin: makeLabelTexture('REEM-ahmed  CRT 14"', { w: 512, h: 64, fg: '#a39d93' }),
    }),
    [],
  )
  useEffect(() => () => Object.values(labels).forEach((t) => t.dispose()), [labels])


  const front = 0.405 // z of the base unit's front face
  return (
    <group>
      {/* ── base unit ── */}
      <Box args={[1.9, 0.42, 1.5]} position={[0, 0.21, -0.35]} />
      {/* bevel line */}
      <Box args={[1.9, 0.012, 0.01]} position={[0, 0.36, front]} material={plasticDark} cast={false} />
      {/* vents on top */}
      {Array.from({ length: 9 }).map((_, i) => (
        <Box key={i} args={[0.32, 0.006, 0.025]} position={[0.62, 0.423, -0.75 + i * 0.06]} material={black} cast={false} />
      ))}
      {Array.from({ length: 9 }).map((_, i) => (
        <Box key={'l' + i} args={[0.32, 0.006, 0.025]} position={[-0.62, 0.423, -0.75 + i * 0.06]} material={black} cast={false} />
      ))}
      {/* CD drive bay */}
      <Box args={[0.8, 0.14, 0.004]} position={[DRIVE.slot.x, DRIVE.slot.y - 0.01, front - 0.0015]} material={plasticDark} cast={false} />
      <Box args={[0.68, 0.054, 0.01]} position={[DRIVE.slot.x, DRIVE.slot.y, front - 0.0035]} material={black} cast={false} />
      <Tray />
      {/* floppy slot */}
      <Box args={[0.5, 0.1, 0.012]} position={[-0.45, 0.26, front]} material={plasticDark} cast={false} />
      <Box args={[0.38, 0.016, 0.02]} position={[-0.45, 0.27, front + 0.002]} material={black} cast={false} />
      {/* power LED + brand */}
      <mesh position={[-0.82, 0.1, front + 0.006]}>
        <circleGeometry args={[0.014, 16]} />
        <meshBasicMaterial color={PALETTE.pink} toneMapped={false} />
      </mesh>
      <mesh position={[-0.5, 0.1, front + 0.003]}>
        <planeGeometry args={[0.4, 0.075]} />
        <meshBasicMaterial map={labels.brand} transparent />
      </mesh>
      {/* sticky note */}
      <mesh position={[0.76, 0.15, front + 0.004]} rotation={[0, 0, 0.08]}>
        <planeGeometry args={[0.16, 0.16]} />
        <meshStandardMaterial map={labels.note} roughness={0.9} />
      </mesh>

      {/* ── monitor ── */}
      <Box args={[0.72, 0.12, 0.62]} position={[0, 0.48, -0.15]} material={plasticDark} />
      {/* front bezel */}
      <Box args={[1.42, 1.22, 0.34]} position={[0, 1.15, 0.12]} />
      {/* screen recess frame */}
      <Box args={[1.22, 0.04, 0.04]} position={[0, SCREEN.center.y + 0.45, 0.305]} material={plasticDark} cast={false} />
      <Box args={[1.22, 0.04, 0.04]} position={[0, SCREEN.center.y - 0.45, 0.305]} material={plasticDark} cast={false} />
      <Box args={[0.04, 0.94, 0.04]} position={[0.6, SCREEN.center.y, 0.305]} material={plasticDark} cast={false} />
      <Box args={[0.04, 0.94, 0.04]} position={[-0.6, SCREEN.center.y, 0.305]} material={plasticDark} cast={false} />
      {/* dark tube behind the glass edges */}
      <mesh position={[0, SCREEN.center.y, 0.292]}>
        <planeGeometry args={[1.2, 0.92]} />
        <meshBasicMaterial color="#050505" />
      </mesh>
      {/* chin: label + power button + led */}
      <mesh position={[-0.35, 0.62, 0.292]}>
        <planeGeometry args={[0.5, 0.06]} />
        <meshBasicMaterial map={labels.chin} transparent />
      </mesh>
      <Box args={[0.09, 0.07, 0.02]} position={[0.58, 0.62, 0.3]} material={plasticDark} />
      <mesh position={[0.47, 0.62, 0.293]}>
        <circleGeometry args={[0.012, 16]} />
        <meshBasicMaterial color={PALETTE.pink} toneMapped={false} />
      </mesh>
      {/* tube body (tapered back) */}
      <group position={[0, 1.13, -0.42]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow material={plastic}>
          <cylinderGeometry args={[0.5, 0.8, 0.72, 4, 1]} />
        </mesh>
      </group>
      {/* cable to the keyboard */}
      <mesh position={[-0.62, 0.02, 0.62]} rotation={[Math.PI / 2, 0, 0.4]}>
        <torusGeometry args={[0.3, 0.012, 8, 32, Math.PI]} />
        <meshStandardMaterial color="#d8d3cb" roughness={0.6} />
      </mesh>
    </group>
  )
}

export function Computer() {
  return (
    <group>
      <ModelSlot cfg={MODELS.computer} fallback={<BuiltInComputer />} />
      <Screen />
    </group>
  )
}
