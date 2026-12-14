import { useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Sparkles } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette, Noise, SMAA } from '@react-three/postprocessing'
import { easing } from 'maath'
import * as THREE from 'three'
import { useStore } from '../store'
import { PALETTE } from '../theme'
import { FOV, cameraPose } from './layout'
import { Computer } from './Computer'
import { Room } from './Room'
import { Cases } from './Cases'

// how long the camera takes to fly to each phase's view (seconds)
const DUR = { boot: 0.01, desk: 1.5, case: 1.1, insert: 1.5, eject: 1.4, reading: 1.5, ready: 1.2, zoom: 1.15, inside: 0.8 }
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
const easeIn = (x) => x * x * x

/**
 * Cinematic camera: every phase change starts a new eased flight along a
 * gentle arc (instead of a linear chase), plus soft parallax and breathing.
 */
function CameraRig() {
  const { camera, size, pointer } = useThree()
  const f = useRef(null) // current flight
  const look = useRef(new THREE.Vector3())
  const par = useRef(new THREE.Vector3())
  const tmp = useRef({ p: new THREE.Vector3(), l: new THREE.Vector3(), mid: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3() })

  useFrame((state, dt) => {
    const { phase, deskAt } = useStore.getState()
    const aspect = size.width / size.height
    const key = phase + ':' + aspect.toFixed(2)
    const pose = cameraPose(phase, aspect)

    if (!f.current) {
      // first frame: jump straight to the pose
      camera.position.set(...pose.pos)
      look.current.set(...pose.look)
      f.current = { key, from: camera.position.clone(), fromL: look.current.clone(), t: 1, dur: 1, phase }
    }
    if (f.current.key !== key) {
      // the very first pull-back from the screen is slow and dramatic
      const first = f.current.phase === 'boot' && phase === 'desk'
      f.current = {
        key,
        phase,
        from: camera.position.clone().sub(par.current),
        fromL: look.current.clone(),
        t: 0,
        dur: first ? 3.2 : DUR[phase] ?? 1.2,
      }
    }
    const fl = f.current
    fl.t = Math.min(1, fl.t + dt / fl.dur)
    const e = phase === 'zoom' ? easeIn(fl.t) : easeInOut(fl.t)
    const { p, l, mid, a, b } = tmp.current
    const to = a.set(...pose.pos)
    // arc: lift the midpoint a little, proportional to the distance travelled
    mid.lerpVectors(fl.from, to, 0.5)
    mid.y += fl.from.distanceTo(to) * (phase === 'zoom' ? 0 : 0.12)
    p.copy(fl.from).lerp(mid, e)
    b.copy(mid).lerp(to, e)
    p.lerp(b, e)
    l.copy(fl.fromL).lerp(b.set(...pose.look), e)

    // parallax + breathing, only while looking at the desk
    const free = phase === 'desk' || phase === 'case'
    const tx = free ? pointer.x * (phase === 'case' ? 0.08 : 0.3) : 0
    const ty = free ? pointer.y * (phase === 'case' ? 0.04 : 0.14) : 0
    easing.damp3(par.current, [tx, ty, 0], 0.6, dt)
    const breathe = phase === 'desk' ? Math.sin(state.clock.elapsedTime * 0.5) * 0.03 : 0
    camera.position.copy(p).add(par.current)
    camera.position.y += breathe
    look.current.copy(l)
    camera.lookAt(look.current)
    void deskAt
  })
  return null
}

export function Scene({ active = true }) {
  const onMiss = () => {
    const s = useStore.getState()
    if (s.phase === 'case') s.closeCase()
  }
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      shadows
      dpr={[1, 1.6]}
      camera={{ fov: FOV, near: 0.05, far: 60, position: [0, 1.2, 1.6] }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      onPointerMissed={onMiss}
    >
      <color attach="background" args={[PALETTE.black]} />
      <fog attach="fog" args={['#000000', 9, 26]} />
      <ambientLight intensity={0.18} color="#ffe6e9" />
      {/* soft city light coming through the window */}
      <directionalLight position={[1, 3, -4]} intensity={0.35} color="#ffd6dc" />
      {/* cool fill from the viewer side */}
      <pointLight position={[3.5, 2.5, 3.5]} intensity={4} distance={12} decay={2} color="#e9e3ff" />

      <CameraRig />
      <Room />
      <Computer />
      <Cases />
      <ContactShadows position={[0.3, 0.002, 0]} scale={9} blur={2.4} opacity={0.55} far={2} resolution={512} frames={1} />
      {/* dust floating in the lamp light */}
      <Sparkles position={[-1.45, 0.65, -0.2]} scale={[1.5, 1.2, 1.2]} count={55} size={1.6} speed={0.22} opacity={0.65} color="#ffd9d4" noise={0.6} />
      {/* far city lights twinkling behind the window */}
      <Sparkles position={[0.2, 2.1, -2.3]} scale={[6.4, 2, 0.3]} count={70} size={2.2} speed={0.05} opacity={0.8} color="#ff98a2" />

      <EffectComposer multisampling={0}>
        <SMAA />
        <Bloom intensity={0.75} luminanceThreshold={0.62} luminanceSmoothing={0.25} mipmapBlur />
        <Noise opacity={0.035} />
        <Vignette offset={0.25} darkness={0.75} />
      </EffectComposer>
    </Canvas>
  )
}
