import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useCursor } from '@react-three/drei'
import { easing } from 'maath'
import gsap from 'gsap'
import * as THREE from 'three'
import { useStore } from '../store'
import { CASE_SIZE, frontCasePose, stackPose, trayCenter } from './layout'
import { discAnim, trayOpen } from './anim'
import { makeCoverTexture, makeDiscTexture, makeInnerTexture, makeSpineTexture } from './textures'

// disc anchors of every case, so the disc can follow the open case
const anchors = new Map()

const { w: W, h: H } = CASE_SIZE
const shell = new THREE.MeshPhysicalMaterial({
  color: '#111111',
  roughness: 0.15,
  metalness: 0,
  clearcoat: 1,
  clearcoatRoughness: 0.1,
})
const trayMat = new THREE.MeshStandardMaterial({ color: '#0a0a0a', roughness: 0.6 })

// spine plane: text runs along the case height, normal points out of the spine side
const SPINE_Q = new THREE.Quaternion().setFromRotationMatrix(
  new THREE.Matrix4().makeBasis(
    new THREE.Vector3(0, -1, 0),
    new THREE.Vector3(0, 0, 1),
    new THREE.Vector3(-1, 0, 0),
  ),
)

const smooth = (x) => x * x * (3 - 2 * x)
const tmpV = new THREE.Vector3()

function CDCase({ cat, index }) {
  const fontsReady = useStore((s) => s.fontsReady)
  const hoveredId = useStore((s) => s.hovered)
  const phase = useStore((s) => s.phase)
  const aspect = useThree((s) => s.size.width / s.size.height)

  const group = useRef()
  const contents = useRef()
  const hinge = useRef()
  const anchor = useRef()
  const spineMat = useRef()
  const st = useRef({ p: 0, o: 0, h: 0 })

  const tex = useMemo(
    () => ({
      cover: makeCoverTexture(cat, index),
      inner: makeInnerTexture(cat),
      spine: makeSpineTexture(cat, index),
    }),
    // redraw once the web fonts have loaded
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cat, index, fontsReady],
  )
  useEffect(() => () => Object.values(tex).forEach((t) => t.dispose()), [tex])

  const coverMats = useMemo(
    () => [
      shell,
      shell,
      shell,
      shell,
      new THREE.MeshStandardMaterial({ map: tex.cover, roughness: 0.35 }),
      new THREE.MeshStandardMaterial({ map: tex.inner, roughness: 0.6 }),
    ],
    [tex],
  )

  const S = useMemo(() => stackPose(index), [index])
  const F = useMemo(() => frontCasePose(aspect), [aspect])

  useEffect(() => {
    anchors.set(cat.slug, anchor)
    return () => anchors.delete(cat.slug)
  }, [cat.slug])

  useCursor(hoveredId === cat.slug && phase === 'desk')

  useFrame(({ clock }, dt) => {
    const { phase, selected, hovered } = useStore.getState()
    const me = selected === cat.slug
    const front = me && (phase === 'case' || (phase === 'insert' && discAnim.t < 0.22))
    const s = st.current
    easing.damp(s, 'p', front ? 1 : 0, front ? 0.35 : 0.45, dt)
    easing.damp(s, 'o', front && s.p > 0.8 ? 1 : 0, 0.22, dt)
    easing.damp(s, 'h', hovered === cat.slug && phase === 'desk' ? 1 : 0, 0.1, dt)

    const e = smooth(Math.min(1, Math.max(0, s.p)))
    const g = group.current
    g.position.lerpVectors(S.position, F.position, e)
    g.position.y += Math.sin(e * Math.PI) * 0.5
    // hover: slide out of the stack towards the viewer
    tmpV.set(0, 0.02, 0.16).multiplyScalar(s.h)
    g.position.add(tmpV)
    g.quaternion.slerpQuaternions(S.quaternion, F.quaternion, e)
    // the open case floats gently instead of freezing in place
    if (s.o > 0.01) {
      const t = clock.elapsedTime
      g.position.y += Math.sin(t * 1.4) * 0.018 * s.o
      g.rotateY(Math.sin(t * 0.9) * 0.05 * s.o)
      g.rotateX(Math.sin(t * 1.1) * 0.025 * s.o)
    }
    // hovered spine glows
    if (spineMat.current) spineMat.current.emissiveIntensity = 0.05 + s.h * 0.9

    hinge.current.rotation.y = -s.o * Math.PI * 0.9
    contents.current.position.x = (W / 2) * s.o
  })

  const onClick = (ev) => {
    ev.stopPropagation()
    const { phase, selected, select, insert } = useStore.getState()
    if (phase === 'desk') select(cat.slug)
    else if (phase === 'case' && selected === cat.slug) insert()
  }

  return (
    <group
      ref={group}
      onClick={onClick}
      onPointerOver={(e) => {
        e.stopPropagation()
        if (useStore.getState().phase === 'desk') useStore.getState().setHovered(cat.slug)
      }}
      onPointerOut={() => {
        if (useStore.getState().hovered === cat.slug) useStore.getState().setHovered(null)
      }}
    >
      <group ref={contents}>
        {/* tray (back half) */}
        <mesh position={[0, 0, -0.0175]} material={shell} castShadow receiveShadow>
          <boxGeometry args={[W, H, 0.035]} />
        </mesh>
        <mesh position={[0, 0, 0.0005]}>
          <circleGeometry args={[0.43, 48]} />
          <meshStandardMaterial color="#161616" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.001]} material={trayMat}>
          <ringGeometry args={[0.05, 0.09, 32]} />
        </mesh>
        <group ref={anchor} position={[0, 0, 0.012]} />
        {/* cover, hinged on the spine edge */}
        <group ref={hinge} position={[-W / 2, 0, 0.03]}>
          <mesh position={[W / 2, 0, 0]} material={coverMats} castShadow>
            <boxGeometry args={[W, H, 0.012]} />
          </mesh>
        </group>
        {/* spine label */}
        <mesh position={[-W / 2 - 0.003, 0, 0.0]} quaternion={SPINE_Q}>
          <planeGeometry args={[H, CASE_SIZE.d]} />
          <meshStandardMaterial
            ref={spineMat}
            map={tex.spine}
            emissiveMap={tex.spine}
            emissive="#ffffff"
            emissiveIntensity={0.05}
            roughness={0.4}
          />
        </mesh>
      </group>
    </group>
  )
}

/* ── The single disc: case → drive tray → inside the computer ── */
const FLAT_Q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2)
const ease = {
  inOut: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  out: (x) => 1 - Math.pow(1 - x, 3),
  backOut: (x) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2),
}
const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)))
const DISC_ON_TRAY = 0.75 // disc scale when it sits in the tray

function Disc() {
  const fontsReady = useStore((s) => s.fontsReady)
  const categories = useStore((s) => s.categories)
  const group = useRef()
  const spin = useRef()
  const start = useRef({ p: new THREE.Vector3(), q: new THREE.Quaternion() })
  const v = useMemo(() => ({ a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3(), tray: new THREE.Vector3() }), [])

  const textures = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.slug, makeDiscTexture(c)])),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fontsReady, categories],
  )
  const mats = useMemo(() => {
    const edge = new THREE.MeshStandardMaterial({ color: '#d0d0d0', metalness: 0.9, roughness: 0.2 })
    const top = new THREE.MeshStandardMaterial({ roughness: 0.25, metalness: 0.35 })
    const bottom = new THREE.MeshStandardMaterial({ color: '#e8d6d8', metalness: 1, roughness: 0.12 })
    return [edge, top, bottom]
  }, [])

  // GSAP drives discAnim.t for the insert / eject sequences
  useEffect(() => {
    let tween
    const unsub = useStore.subscribe((s, prev) => {
      if (s.phase === prev.phase) return
      if (s.phase === 'insert') {
        const a = anchors.get(s.selected)?.current
        if (a) {
          a.getWorldPosition(start.current.p)
          a.getWorldQuaternion(start.current.q)
        }
        discAnim.t = 0
        tween?.kill()
        tween = gsap.to(discAnim, { t: 1, duration: 2.6, ease: 'none', onComplete: () => useStore.getState().setPhase('reading') })
      }
      if (s.phase === 'eject') {
        discAnim.t = 0
        tween?.kill()
        tween = gsap.to(discAnim, {
          t: 1,
          duration: 2.0,
          ease: 'none',
          onComplete: () => useStore.setState({ phase: 'desk', selected: null }),
        })
      }
    })
    return () => {
      unsub()
      tween?.kill()
    }
  }, [])

  useFrame((_, dt) => {
    const { phase, selected } = useStore.getState()
    const g = group.current
    const tex = textures[selected]
    if (tex && mats[1].map !== tex) {
      mats[1].map = tex
      mats[1].needsUpdate = true
    }

    if (phase === 'case' && selected) {
      const a = anchors.get(selected)?.current
      if (!a) return
      a.getWorldPosition(g.position)
      a.getWorldQuaternion(g.quaternion)
      g.scale.setScalar(1)
      g.visible = true
      return
    }

    if (phase === 'insert') {
      const t = discAnim.t
      const open = trayOpen('insert', t)
      trayCenter(open, v.tray)
      const { p: P0, q: Q0 } = start.current
      const hover = v.b.copy(trayCenter(1, v.c)).add(new THREE.Vector3(0, 0.38, 0.05))
      if (t < 0.55) {
        // swoop from the case to just above the open tray (quadratic bezier)
        const u = ease.inOut(seg(t, 0, 0.55))
        const ctrl = v.a.copy(P0).lerp(hover, 0.5).add(new THREE.Vector3(0, 0.45, 0.35))
        const p1 = P0.clone().lerp(ctrl, u)
        const p2 = ctrl.clone().lerp(hover, u)
        g.position.copy(p1.lerp(p2, u))
      } else if (t < 0.68) {
        // settle down into the tray with a tiny bounce
        const u = ease.backOut(seg(t, 0.55, 0.68))
        const land = v.a.copy(trayCenter(1, v.c)).add(new THREE.Vector3(0, 0.012, 0))
        g.position.lerpVectors(hover, land, u)
      } else {
        // ride the tray back into the computer
        g.position.copy(v.tray).add(new THREE.Vector3(0, 0.012, 0))
      }
      g.quaternion.slerpQuaternions(Q0, FLAT_Q, ease.inOut(seg(t, 0.08, 0.5)))
      g.scale.setScalar(1 - (1 - DISC_ON_TRAY) * ease.inOut(seg(t, 0, 0.5)))
      spin.current.rotation.y += dt * (t < 0.55 ? 4 : t < 0.7 ? 1.5 : 0.4)
      g.visible = t < 0.97
      return
    }

    if (phase === 'eject') {
      const t = discAnim.t
      const open = trayOpen('eject', t)
      trayCenter(open, v.tray)
      g.quaternion.copy(FLAT_Q)
      const base = v.a.copy(v.tray).add(new THREE.Vector3(0, 0.012, 0))
      if (t < 0.32) {
        g.position.copy(base)
        g.scale.setScalar(DISC_ON_TRAY)
      } else {
        // pop out of the tray, float up and fade away (back to its case)
        const u = ease.out(seg(t, 0.32, 1))
        g.position.copy(trayCenter(1, v.c)).add(new THREE.Vector3(0, 0.012 + u * 0.6, u * 0.4))
        g.scale.setScalar(DISC_ON_TRAY * (1 - ease.inOut(seg(t, 0.55, 0.9))))
      }
      spin.current.rotation.y += dt * (t < 0.32 ? 0.5 : 6)
      g.visible = t < 0.92
      return
    }
    g.visible = false
  })

  return (
    <group ref={group} visible={false}>
      <group rotation={[Math.PI / 2, 0, 0]}>
        <mesh ref={spin} material={mats} castShadow rotation={[0, Math.PI / 2, 0]}>
          <cylinderGeometry args={[0.4, 0.4, 0.01, 72]} />
        </mesh>
      </group>
    </group>
  )
}

export function Cases() {
  const categories = useStore((s) => s.categories)
  return (
    <group>
      {categories.map((c, i) => (
        <CDCase key={c.slug} cat={c} index={i} />
      ))}
      <Disc />
    </group>
  )
}
