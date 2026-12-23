import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useStore } from '../store'
import { FONTS } from '../theme'
import { SCREEN, DRIVE, TRAY } from './layout'
import { discAnim, trayOpen } from './anim'
import { drawScreen, SCREEN_PX } from './screenDraw'
import { makeLabelTexture, makeBrandTexture } from './textures'
import { Block, NIGHT, Round, paint } from './ink'
import { ModelSlot } from './ModelSlot'
import { MODELS } from './models.config'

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
      light.current.color.set(phase === 'ready' || phase === 'zoom' ? NIGHT.pink : '#ffb3bd')
    }
  })

  return (
    <group position={SCREEN.center}>
      <mesh>
        <planeGeometry args={[SCREEN.width, SCREEN.height]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <pointLight ref={light} position={[0, 0, 0.6]} intensity={1.8} distance={4} decay={2} color="#ffb3bd" />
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
      <Block flat args={[TRAY.width, TRAY.depth, 0.018]} r={0.05} soft={0.004} line={0.006} position={[0, -0.004, 0]} color={NIGHT.deep} />
      {/* disc-shaped recess */}
      <mesh position={[0, 0.0055, 0]} rotation={[-Math.PI / 2, 0, 0]} material={paint(NIGHT.hole)}>
        <circleGeometry args={[0.305, 48]} />
      </mesh>
      <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} material={paint(NIGHT.pink)}>
        <ringGeometry args={[0.04, 0.06, 32]} />
      </mesh>
      {/* front plate (flush with the computer when closed) */}
      <Block args={[0.66, 0.058, 0.024]} r={0.024} soft={0.006} line={0.007} position={[0, 0, TRAY.depth / 2 - 0.006]} color={NIGHT.pink} glow={0.16} />
      <mesh ref={led} position={[-0.27, 0, TRAY.depth / 2 + 0.007]}>
        <boxGeometry args={[0.034, 0.014, 0.006]} />
        <meshStandardMaterial color={NIGHT.hot} emissive={NIGHT.hot} emissiveIntensity={1.6} toneMapped={false} />
      </mesh>
      <mesh position={[0.27, 0, TRAY.depth / 2 + 0.007]}>
        <boxGeometry args={[0.05, 0.02, 0.008]} />
        <meshBasicMaterial color={NIGHT.ink} />
      </mesh>
    </group>
  )
}

/* ── Built-in cartoon computer (used when no GLB is set) ─── */
function BuiltInComputer() {
  const labels = useMemo(
    () => ({
      brand: makeBrandTexture(),
      note: makeLabelTexture('hi :)', { w: 256, h: 256, bg: NIGHT.sun, fg: NIGHT.ink, font: `600 76px ${FONTS.label}` }),
      chin: makeLabelTexture('REEM-ahmed  CRT 14"', { w: 512, h: 64, fg: NIGHT.ink, font: `600 38px ${FONTS.label}` }),
    }),
    [],
  )
  useEffect(() => () => Object.values(labels).forEach((t) => t.dispose()), [labels])
  const back = useMemo(() => [new THREE.CylinderGeometry(0.5, 0.8, 0.72, 4, 1), new THREE.CylinderGeometry(0.52, 0.82, 0.74, 4, 1)], [])

  const front = 0.405 // z of the base unit's front face
  const cy = SCREEN.center.y
  return (
    <group>
      {/* ── base unit ── */}
      <Block args={[1.94, 0.4, 1.5]} r={0.08} soft={0.02} line={0.017} position={[0, 0.22, -0.35]} color={NIGHT.body} />
      {[-0.75, 0.75].map((x) => (
        <Round key={x} args={[0.07, 0.08, 0.05]} sides={20} position={[x, 0.01, 0.25]} color={NIGHT.ink} line={0} />
      ))}
      {/* vents on top */}
      {[-0.62, 0.62].map((x) =>
        Array.from({ length: 6 }, (_, i) => (
          <mesh key={x + '' + i} position={[x, 0.4215, -0.74 + i * 0.09]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.004, 0.3, 2, 6]} />
            <meshBasicMaterial color={NIGHT.ink} />
          </mesh>
        )),
      )}
      {/* CD drive bay */}
      <Block args={[0.8, 0.13, 0.02]} r={0.045} soft={0.005} line={0.007} position={[DRIVE.slot.x, DRIVE.slot.y - 0.002, front - 0.008]} color={NIGHT.bodyDark} cast={false} />
      <Block args={[0.7, 0.07, 0.006]} r={0.03} soft={0.002} line={0} position={[DRIVE.slot.x, DRIVE.slot.y, front + 0.0025]} color={NIGHT.hole} cast={false} />
      <Tray />
      {/* floppy slot */}
      <Block args={[0.5, 0.11, 0.02]} r={0.04} soft={0.005} line={0.007} position={[-0.45, 0.27, front - 0.004]} color={NIGHT.bodyDark} cast={false} />
      <Block args={[0.38, 0.026, 0.012]} r={0.012} soft={0.003} line={0} position={[-0.45, 0.28, front + 0.005]} color={NIGHT.ink} cast={false} />
      <Block args={[0.07, 0.022, 0.014]} r={0.01} soft={0.003} line={0} position={[-0.27, 0.24, front + 0.006]} color={NIGHT.pink} cast={false} />
      {/* power LED + brand */}
      <mesh position={[-0.84, 0.12, front + 0.004]}>
        <circleGeometry args={[0.024, 20]} />
        <meshBasicMaterial color={NIGHT.ink} />
      </mesh>
      <mesh position={[-0.84, 0.12, front + 0.006]}>
        <circleGeometry args={[0.015, 16]} />
        <meshBasicMaterial color={NIGHT.hot} toneMapped={false} />
      </mesh>
      <mesh position={[-0.55, 0.12, front + 0.003]}>
        <planeGeometry args={[0.46, 0.086]} />
        <meshBasicMaterial map={labels.brand} transparent />
      </mesh>
      {/* sticky note */}
      <mesh position={[0.79, 0.15, front + 0.008]} rotation={[0, 0, 0.08]}>
        <planeGeometry args={[0.172, 0.172]} />
        <meshBasicMaterial color={NIGHT.ink} />
      </mesh>
      <mesh position={[0.79, 0.15, front + 0.01]} rotation={[0, 0, 0.08]}>
        <planeGeometry args={[0.156, 0.156]} />
        <meshStandardMaterial map={labels.note} emissive="#ffffff" emissiveMap={labels.note} emissiveIntensity={0.15} roughness={0.9} />
      </mesh>

      {/* ── monitor ── */}
      <Round args={[0.34, 0.42, 0.13]} position={[0, 0.48, -0.15]} color={NIGHT.bodyDark} line={0.014} />
      {/* front bezel, a dark ring around the glass */}
      <Block args={[1.48, 1.26, 0.34]} r={0.13} soft={0.035} line={0.018} position={[0, 1.15, 0.12]} color={NIGHT.body} />
      <Block args={[1.27, 0.985, 0.03]} r={0.075} soft={0.012} line={0.01} position={[0, cy, 0.287]} color={NIGHT.deep} cast={false} />
      {/* chin: label + power button + led */}
      <mesh position={[-0.35, 0.61, 0.293]}>
        <planeGeometry args={[0.52, 0.065]} />
        <meshBasicMaterial map={labels.chin} transparent />
      </mesh>
      <Block args={[0.13, 0.066, 0.03]} r={0.028} soft={0.008} line={0.008} position={[0.55, 0.612, 0.3]} color={NIGHT.pink} />
      <mesh position={[0.43, 0.612, 0.293]}>
        <circleGeometry args={[0.014, 16]} />
        <meshBasicMaterial color={NIGHT.hot} toneMapped={false} />
      </mesh>
      {/* tube body (tapered back) */}
      <group position={[0, 1.13, -0.42]} rotation={[-Math.PI / 2, 0, 0]}>
        <group rotation={[0, Math.PI / 4, 0]}>
          <mesh geometry={back[0]} castShadow receiveShadow material={paint(NIGHT.bodyDark)} />
          <mesh geometry={back[1]}>
            <meshBasicMaterial color={NIGHT.ink} side={THREE.BackSide} />
          </mesh>
        </group>
      </group>
      {/* cable to the keyboard */}
      <mesh position={[-0.62, 0.02, 0.62]} rotation={[Math.PI / 2, 0, 0.4]}>
        <torusGeometry args={[0.3, 0.016, 8, 32, Math.PI]} />
        <meshStandardMaterial color={NIGHT.pink} roughness={0.6} />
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
