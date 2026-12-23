import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useCursor } from '@react-three/drei'
import { easing } from 'maath'
import gsap from 'gsap'
import * as THREE from 'three'
import { useStore } from '../store'
import { CASE_SIZE, ROW, frontCasePose, standPose, trayCenter } from './layout'
import { discAnim, trayOpen } from './anim'
import { INK, lookOf, makeCoverTexture, makeDiscTexture, makeInnerTexture, makeKeyTexture } from './textures'

// disc anchors of every case, so the disc can follow the open case
const anchors = new Map()

const { w: W, h: H } = CASE_SIZE

/**
 * A soft slab with round corners, like the things in the VR room.
 * Material 0 is the front, 1 the edge, 2 the back. `grow` makes it bigger for the ink line around it.
 */
function slab(w, h, d, r, soft = 0.012, grow = 0) {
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

const LINE = 0.016 // thickness of the ink line
const geos = {
  back: slab(W, H, 0.04, 0.11),
  backInk: slab(W, H, 0.04, 0.11, 0.012, LINE),
  cover: slab(W, H, 0.03, 0.11),
  coverInk: slab(W, H, 0.03, 0.11, 0.012, LINE),
  key: slab(0.62, 0.42, ROW.key, 0.07, 0.03),
  keyInk: slab(0.62, 0.42, ROW.key, 0.07, 0.03, 0.013),
}

// lit by the lamp, but with a little light of its own so the print stays readable in the dark
const paper = (map, glow = 0.3) =>
  new THREE.MeshStandardMaterial({ map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: glow, roughness: 0.75 })
const paint = (color, glow = 0.24) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: glow, roughness: 0.7 })

function Ink({ geometry }) {
  // the same shape, a little bigger, seen from the inside: a drawn outline
  return (
    <mesh geometry={geometry} raycast={() => null}>
      <meshBasicMaterial color={INK} side={THREE.BackSide} />
    </mesh>
  )
}

const smooth = (x) => x * x * (3 - 2 * x)
const tmpV = new THREE.Vector3()
const PEEK = 0.42 // how far the disc looks out of its folder

function CDCase({ cat, index }) {
  const fontsReady = useStore((s) => s.fontsReady)
  const hoveredId = useStore((s) => s.hovered)
  const phase = useStore((s) => s.phase)
  const aspect = useThree((s) => s.size.width / s.size.height)
  const canvas = useThree((s) => s.gl.domElement)

  const group = useRef()
  const contents = useRef()
  const hinge = useRef()
  const anchor = useRef()
  const disc = useRef()
  const key = useRef()
  const st = useRef({ p: 0, o: 0, h: 0, up: 0, v: 0, spin: 0 })

  const L = lookOf(index)
  const mats = useMemo(() => {
    const tex = { cover: makeCoverTexture(cat, index), inner: makeInnerTexture(cat, index), key: makeKeyTexture(index), disc: makeDiscTexture(cat, index) }
    const side = paint(L.side)
    return {
      tex,
      cover: [paper(tex.cover, 0.5), side, paper(tex.inner)],
      back: [paint(L.bg === '#37262c' ? '#4d3740' : L.side, 0.16), side, side],
      key: [paper(tex.key, 0.34), paint('#d9b9b6', 0.24), paint('#d9b9b6')],
      disc: paper(tex.disc, 0.5),
    }
    // redraw once the web fonts have loaded
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cat, index, fontsReady])
  useEffect(() => () => Object.values(mats.tex).forEach((t) => t.dispose()), [mats])

  const S = useMemo(() => standPose(index), [index])
  const F = useMemo(() => frontCasePose(aspect), [aspect])

  useEffect(() => {
    anchors.set(cat.slug, anchor)
    return () => anchors.delete(cat.slug)
  }, [cat.slug])

  const hot = hoveredId === cat.slug && phase === 'desk'
  useCursor(hot)
  useEffect(() => {
    if (!hot) return
    canvas.dataset.cursor = 'Open'
    return () => {
      delete canvas.dataset.cursor
    }
  }, [hot, canvas])

  useFrame(({ clock }, dt) => {
    const { phase, selected, hovered } = useStore.getState()
    const time = clock.elapsedTime
    const me = selected === cat.slug
    const front = me && (phase === 'case' || (phase === 'insert' && discAnim.t < 0.22))
    const s = st.current
    const step = Math.min(dt, 0.033)
    easing.damp(s, 'p', front ? 1 : 0, front ? 0.35 : 0.45, dt)
    easing.damp(s, 'o', front && s.p > 0.8 ? 1 : 0, 0.22, dt)
    easing.damp(s, 'h', hovered === cat.slug && phase === 'desk' ? 1 : 0, 0.1, dt)
    // hovered: it jumps up from its key like a spring
    s.v += (s.h - s.up) * 190 * step - s.v * 13 * step
    s.up += s.v * step

    const e = smooth(Math.min(1, Math.max(0, s.p)))
    const g = group.current
    g.position.lerpVectors(S.position, F.position, e)
    g.position.y += Math.sin(e * Math.PI) * 0.5
    g.position.add(tmpV.set(0, 0.13, 0.1).multiplyScalar(s.up * (1 - e)))
    g.quaternion.slerpQuaternions(S.quaternion, F.quaternion, e)
    g.rotateZ(Math.sin(time * 9) * 0.03 * s.h * (1 - e))
    g.scale.setScalar(ROW.scale + (1 - ROW.scale) * e)
    // the open case floats gently instead of freezing in place
    if (s.o > 0.01) {
      g.position.y += Math.sin(time * 1.4) * 0.018 * s.o
      g.rotateY(Math.sin(time * 0.9) * 0.05 * s.o)
      g.rotateX(Math.sin(time * 1.1) * 0.025 * s.o)
    }
    // the print lights up, the key goes down
    mats.cover[0].emissiveIntensity = 0.5 + s.h * 0.18
    key.current.position.y = ROW.key / 2 - 0.045 * s.h

    // the disc looks out of the folder and slips inside when you take it
    const idle = Math.sin(time * 1.1 + index * 1.7) * 0.012
    anchor.current.position.y = (PEEK + idle + s.up * 0.1) * (1 - e)
    disc.current.visible = !(me && phase !== 'desk')
    s.spin -= s.h * step * 5
    disc.current.rotation.z = Math.sin(time * 0.5 + index * 2) * 0.18 * (1 - s.h) + s.spin

    hinge.current.rotation.y = -s.o * Math.PI * 0.9
    contents.current.position.x = (W / 2) * s.o
  })

  const onClick = (ev) => {
    ev.stopPropagation()
    const { phase, selected, select, insert } = useStore.getState()
    if (phase === 'desk') select(cat.slug)
    else if (phase === 'case' && selected === cat.slug) insert()
  }
  const hand = {
    onClick,
    onPointerOver: (e) => {
      e.stopPropagation()
      if (useStore.getState().phase === 'desk') useStore.getState().setHovered(cat.slug)
    },
    onPointerOut: () => {
      if (useStore.getState().hovered === cat.slug) useStore.getState().setHovered(null)
    },
  }

  return (
    <group>
      {/* the keyboard key it stands on */}
      <group position={[S.foot.x, 0, S.foot.z]} rotation={[0, S.yaw, 0]} {...hand}>
        <group ref={key} rotation={[-Math.PI / 2, 0, 0]}>
          <mesh geometry={geos.key} material={mats.key} castShadow receiveShadow />
          <Ink geometry={geos.keyInk} />
        </group>
      </group>
      <group ref={group} {...hand}>
        <group ref={contents}>
          {/* back half */}
          <mesh position={[0, 0, -0.026]} geometry={geos.back} material={mats.back} castShadow receiveShadow />
          <group position={[0, 0, -0.026]}>
            <Ink geometry={geos.backInk} />
          </group>
          <group ref={anchor} position={[0, 0, 0.004]}>
            <mesh ref={disc} material={mats.disc}>
              <circleGeometry args={[0.4, 64]} />
            </mesh>
          </group>
          {/* cover, hinged on the left edge */}
          <group ref={hinge} position={[-W / 2, 0, 0.028]}>
            <group position={[W / 2, 0, 0]}>
              <mesh geometry={geos.cover} material={mats.cover} castShadow />
              <Ink geometry={geos.coverInk} />
            </group>
          </group>
        </group>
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
    () => Object.fromEntries(categories.map((c, i) => [c.slug, makeDiscTexture(c, i)])),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fontsReady, categories],
  )
  const mats = useMemo(() => {
    const edge = new THREE.MeshStandardMaterial({ color: INK, roughness: 0.6 })
    const top = new THREE.MeshStandardMaterial({ roughness: 0.6, emissive: '#ffffff', emissiveIntensity: 0.5 })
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
      mats[1].map = mats[1].emissiveMap = tex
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
