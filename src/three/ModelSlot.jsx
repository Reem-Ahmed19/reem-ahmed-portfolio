import { Suspense, useMemo, Component } from 'react'
import { useGLTF } from '@react-three/drei'

function Gltf({ cfg }) {
  const { scene } = useGLTF(cfg.url)
  const obj = useMemo(() => {
    const s = scene.clone(true)
    s.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true
        o.receiveShadow = true
        if (cfg.hideMeshes?.includes(o.name)) o.visible = false
      }
    })
    return s
  }, [scene, cfg])
  return (
    <primitive object={obj} position={cfg.position} rotation={cfg.rotation} scale={cfg.scale} />
  )
}

// If the GLB fails to load we quietly fall back to the built-in model.
class Boundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(e) {
    console.warn('[ModelSlot] could not load model, using built-in one:', e?.message)
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

/** Renders your GLB if `cfg.url` is set, otherwise the built-in `fallback`. */
export function ModelSlot({ cfg, fallback }) {
  if (!cfg?.url) return fallback
  return (
    <Boundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <Gltf cfg={cfg} />
      </Suspense>
    </Boundary>
  )
}
