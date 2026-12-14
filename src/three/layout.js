import * as THREE from 'three'

// ─────────────────────────────────────────────────────────────
//  Where things sit on the desk (1 unit ≈ 25 cm).
//  If you swap in your own GLB computer, move SCREEN and DRIVE
//  so they line up with the screen glass and the disc slot.
// ─────────────────────────────────────────────────────────────
export const FOV = 38

export const SCREEN = {
  center: new THREE.Vector3(0, 1.19, 0.306),
  width: 1.12,
  height: 0.86,
}

export const DRIVE = {
  slot: new THREE.Vector3(0.38, 0.27, 0.405),
}

export const CASE_SIZE = { w: 0.95, h: 1.1, d: 0.07 }

// Two stacks of CD cases on the right of the desk
export const STACKS = [
  { x: 1.72, z: -0.05, rotY: 0.06 },
  { x: 2.95, z: 0.05, rotY: -0.08 },
]

const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2))

/** distance needed for the screen to fill the view */
export function screenFitDistance(aspect) {
  return Math.max(SCREEN.height / 2 / tan, SCREEN.width / 2 / (tan * aspect))
}

/** camera pose for every phase, adapted to the viewport aspect ratio */
export function cameraPose(phase, aspect) {
  const k = THREE.MathUtils.clamp(1.5 / aspect, 1, 2.35) // pull back on tall/narrow screens
  const fit = screenFitDistance(aspect)
  const c = SCREEN.center

  switch (phase) {
    case 'boot':
      return { pos: [c.x, c.y, c.z + fit * 0.9], look: [c.x, c.y, c.z] }
    case 'insert':
    case 'eject': {
      const look = [0.35, 0.35, 0.2]
      return { pos: [look[0] + 0.25 * k, look[1] + 0.75 * k, look[2] + 2.3 * k], look }
    }
    case 'reading':
    case 'ready':
      return { pos: [c.x, c.y + 0.1, c.z + fit * 1.6], look: [c.x, c.y - 0.03, c.z] }
    case 'zoom':
      return { pos: [c.x, c.y, c.z + fit * 0.55], look: [c.x, c.y, c.z] }
    case 'inside':
      return { pos: [c.x, c.y, c.z + fit * 0.25], look: [c.x, c.y, c.z] }
    case 'desk':
    case 'case':
    default: {
      if (aspect < 1) {
        // phones / portrait: frame the computer + first stack, a little higher
        // so the CD rail (HTML) fits underneath
        const kk = THREE.MathUtils.clamp(1.5 / aspect, 1, 2.0)
        return { pos: [0.8, 1.25 + 1.0 * kk, 5.4 * kk], look: [0.8, 0.62, 0] }
      }
      return { pos: [0.45, 0.95 + 1.1 * k, 5.4 * k], look: [0.45, 0.95, 0] }
    }
  }
}

/** where the opened case floats: in front of the desk camera, sized to fit */
export function frontCasePose(aspect) {
  const { pos, look } = cameraPose('desk', aspect)
  const p = new THREE.Vector3(...pos)
  const dir = new THREE.Vector3(...look).sub(p).normalize()
  const halfW = CASE_SIZE.w * 1.3
  const halfH = CASE_SIZE.h * 0.8
  const dist = Math.max(halfH / tan, halfW / (tan * aspect))
  const position = p.clone().add(dir.multiplyScalar(dist))
  const m = new THREE.Matrix4().lookAt(position, p, new THREE.Vector3(0, 1, 0))
  // Matrix4.lookAt points -Z at the target; we want +Z (the cover) to face the camera
  const quaternion = new THREE.Quaternion().setFromRotationMatrix(m)
  quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI))
  return { position, quaternion }
}

/** a case lying flat in a stack, spine facing the viewer */
export const STACK_BASIS = new THREE.Quaternion().setFromRotationMatrix(
  new THREE.Matrix4().makeBasis(
    new THREE.Vector3(0, 0, -1), // case width  → into the stack
    new THREE.Vector3(-1, 0, 0), // case height → along the desk
    new THREE.Vector3(0, 1, 0), // cover       → facing up
  ),
)

export function stackPose(index) {
  // fill the stacks alternately so both stay even
  const stack = STACKS[index % STACKS.length]
  const lvl = Math.floor(index / STACKS.length)
  const position = new THREE.Vector3(
    stack.x + Math.sin(lvl * 2.3) * 0.03,
    CASE_SIZE.d / 2 + lvl * (CASE_SIZE.d + 0.004),
    stack.z + Math.cos(lvl * 1.7) * 0.03,
  )
  const quaternion = new THREE.Quaternion()
    .setFromAxisAngle(new THREE.Vector3(0, 1, 0), stack.rotY + Math.sin(lvl * 3.1) * 0.04)
    .multiply(STACK_BASIS)
  return { position, quaternion }
}

/** centre of the CD tray top surface, for 0 (closed) … 1 (open) */
export const TRAY = { depth: 0.66, width: 0.64 }
export function trayCenter(open, target = new THREE.Vector3()) {
  return target.set(DRIVE.slot.x, DRIVE.slot.y + 0.008, DRIVE.slot.z - TRAY.depth / 2 + open * 0.62)
}
