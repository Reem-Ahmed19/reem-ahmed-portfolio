import { useEffect, useRef } from 'react'
import { scroller } from '../../lib/lenis'

/*
  Site-wide animated background: dark flowing "silk" with pink sheen.
  One small WebGL fragment shader, rendered at half resolution (cheap).
  - flows slowly over time
  - shifts as you scroll the page
  - a soft pink light follows the mouse
  Falls back to a CSS gradient if WebGL isn't available.
*/

const VERT = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uScroll;
uniform vec2 uMouse;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = m * p; a *= 0.5; }
  return v;
}

float fbm4(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = m * p; a *= 0.5; }
  return v;
}

// height of the fabric at p: smooth, wide folds bent by a slow warp
float silk(vec2 p, float t) {
  vec2 w = vec2(fbm4(p * 0.7 + vec2(t, -t * 0.6)), fbm4(p * 0.7 + vec2(3.1 - t * 0.7, 7.4 + t)));
  vec2 q = p + 1.6 * w;
  return sin(q.x * 2.0 + q.y * 1.2 + fbm4(q * 0.9) * 2.2) * 0.5 + 0.5;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y * 1.15;
  float t = uTime * 0.03;
  p.y -= uScroll * 0.0003;              // the silk drifts as the page scrolls
  p.x += sin(uScroll * 0.00035) * 0.25;

  // fabric height + its slope -> a normal we can light like satin
  float e = 0.004;
  float h = silk(p, t);
  float hx = silk(p + vec2(e, 0.0), t) - h;
  float hy = silk(p + vec2(0.0, e), t) - h;
  vec3 n = normalize(vec3(-hx / e * 0.32, -hy / e * 0.32, 1.0));

  vec3 L = normalize(vec3(-0.55, 0.65, 0.55));
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 Hv = normalize(L + V);
  float diff = clamp(dot(n, L), 0.0, 1.0);
  float spec = pow(clamp(dot(n, Hv), 0.0, 1.0), 38.0);
  float rim = pow(1.0 - n.z, 1.5);

  vec3 black = vec3(0.010, 0.008, 0.009);
  vec3 wine  = vec3(0.17, 0.04, 0.06);
  vec3 pink  = vec3(1.0, 0.596, 0.635);
  vec3 col = mix(black, wine, smoothstep(0.35, 1.0, diff));
  col += pink * spec * 0.5;
  col += pink * rim * 0.12;
  col += vec3(1.0) * pow(spec, 5.0) * 0.2;

  // soft pink light under the cursor
  vec2 m = (uMouse - 0.5 * uRes) / uRes.y * 1.15;
  float d = length(p - vec2(m.x, m.y - uScroll * 0.0003 + uScroll * 0.0003));
  col += pink * 0.09 * exp(-d * d * 3.0);

  // darker towards the edges so text always reads
  float vig = smoothstep(1.3, 0.2, length(uv - 0.5) * 1.5);
  col *= mix(0.4, 1.0, vig);
  gl_FragColor = vec4(col, 1.0);
}
`

export function SilkBackground() {
  const ref = useRef()

  useEffect(() => {
    const canvas = ref.current
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
    if (!gl) {
      canvas.classList.add('is-fallback')
      return
    }
    const sh = (type, src) => {
      const s = gl.createShader(type)
      gl.shaderSource(s, src)
      gl.compileShader(s)
      return s
    }
    const prog = gl.createProgram()
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      canvas.classList.add('is-fallback')
      return
    }
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const u = {
      res: gl.getUniformLocation(prog, 'uRes'),
      time: gl.getUniformLocation(prog, 'uTime'),
      scroll: gl.getUniformLocation(prog, 'uScroll'),
      mouse: gl.getUniformLocation(prog, 'uMouse'),
    }

    const SCALE = 0.5 // half resolution, the silk is soft anyway
    const resize = () => {
      canvas.width = Math.max(1, Math.round(innerWidth * SCALE))
      canvas.height = Math.max(1, Math.round(innerHeight * SCALE))
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(u.res, canvas.width, canvas.height)
    }
    resize()
    window.addEventListener('resize', resize)

    const mouse = { x: innerWidth * 0.7, y: innerHeight * 0.3, tx: innerWidth * 0.7, ty: innerHeight * 0.3 }
    const onMove = (e) => {
      mouse.tx = e.clientX
      mouse.ty = e.clientY
    }
    window.addEventListener('pointermove', onMove)

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf
    let smoothScroll = 0
    const start = performance.now()
    const frame = () => {
      const y = scroller.lenis?.scroll ?? window.scrollY
      smoothScroll += (y - smoothScroll) * 0.08
      mouse.x += (mouse.tx - mouse.x) * 0.06
      mouse.y += (mouse.ty - mouse.y) * 0.06
      gl.uniform1f(u.time, reduce ? 20 : (performance.now() - start) / 1000)
      gl.uniform1f(u.scroll, smoothScroll)
      gl.uniform2f(u.mouse, mouse.x * SCALE, (innerHeight - mouse.y) * SCALE)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (!reduce) raf = requestAnimationFrame(frame)
    }
    frame()
    const onVis = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden && !reduce) raf = requestAnimationFrame(frame)
    }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  return (
    <div className="silk" aria-hidden>
      <canvas ref={ref} />
      <div className="silk-lines" />
    </div>
  )
}
