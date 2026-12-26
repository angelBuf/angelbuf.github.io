import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Color, FrontSide, Raycaster, ShaderMaterial, Sphere, Vector2, Vector3 } from 'three'

// [x, y, z, scale]: a few big bubbles half off-screen (like the reference), smaller ones drifting between.
const ALL = [
  [5.4, 3.2, -3, 4.2], [-6.2, -4.0, -2, 3.6], [7.6, -2.8, -4, 2.6], [-3.2, 3.6, -5, 1.1],
  [2.2, -3.6, -2, 0.9], [-0.8, 1.6, -7, 0.7], [3.6, 0.6, -6, 0.6], [-6.8, 1.2, -6, 1.3],
]

const vertexShader = /* glsl */ `
  varying vec3 vN; varying vec3 vV; varying vec3 vW;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vW = wp.xyz;
    vN = normalize(normalMatrix * normal);
    vec4 mv = viewMatrix * wp;
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }`

// Soap film on a light background: clear centre, pearly pastel rim (peach, mint, a little lilac), a thin grey edge and white highlights.
const fragmentShader = /* glsl */ `
  uniform float uTime; uniform float uAlpha; uniform vec3 uTint;
  varying vec3 vN; varying vec3 vV; varying vec3 vW;
  void main() {
    vec3 n = normalize(vN); vec3 v = normalize(vV);
    float f = 1.0 - clamp(dot(n, v), 0.0, 1.0);
    float t = f * 2.0 + vW.y * 0.12 + vW.x * 0.05 + uTime * 0.035;
    vec3 film = 0.5 + 0.5 * cos(6.28318 * (t + vec3(0.0, 0.33, 0.67)));
    vec3 col = mix(uTint, 0.7 + 0.3 * film, 0.58);
    col = mix(col, vec3(0.56, 0.54, 0.58), smoothstep(0.86, 1.0, f) * 0.55);
    vec3 r = reflect(-v, n);
    float s = pow(max(dot(r, normalize(vec3(-0.5, 0.8, 0.6))), 0.0), 70.0)
            + pow(max(dot(r, normalize(vec3(0.7, -0.4, 0.5))), 0.0), 24.0) * 0.3;
    float a = pow(f, 1.7) * 0.92 + 0.05;
    gl_FragColor = vec4(mix(col, vec3(1.0), clamp(s, 0.0, 1.0)), clamp(a + s, 0.0, 1.0) * uAlpha);
  }`

const film = () =>
  new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: { uTime: { value: 0 }, uAlpha: { value: 1 }, uTint: { value: new Color('#d9d6d8') } },
    transparent: true,
    depthWrite: false,
    side: FrontSide,
  })

const DROPS = 60 // shared by all bursts
const PER_POP = 20
const HOLD_MS = 220 // on touch screens a bubble is caught by holding it, so swiping still scrolls
const DOUBLE_MS = 380
const NOT_BUBBLE = 'a, button, input, img, video, dialog, .glass, .gcard, .row, .overlay, .hdr'

/** True when the pointer is over empty page, not over a control, a card or letters someone may want to select. */
function isFree(e) {
  const el = e.target
  if (!(el instanceof Element)) return true
  if (el.closest(NOT_BUBBLE)) return false
  const range = document.createRange()
  return ![...el.childNodes].some((n) => {
    if (n.nodeType !== Node.TEXT_NODE) return false
    range.selectNode(n)
    return [...range.getClientRects()].some((r) => e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom)
  })
}

const rand = (a, b) => a + Math.random() * (b - a)
const elastic = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -9 * t) * Math.cos(t * 9))

function Scene({ list }) {
  const g = useRef()
  const meshes = useRef([])
  const drops = useRef([])
  const camera = useThree((s) => s.camera)

  // Per bubble: home (where it floats), speed after a throw, wobble, and its life: float -> pop -> gone -> grow -> float.
  const sim = useMemo(
    () => ({
      bubbles: list.map(([x, y, z, r], i) => ({ home: new Vector3(x, y, z), v: new Vector3(), r, r0: r, wobble: 0, state: 'float', t: 0, phase: i * 1.7, speed: 0.6 + (i % 3) * 0.3, mat: film() })),
      drops: Array.from({ length: DROPS }, () => ({ v: new Vector3(), life: 0, size: 0 })),
      nextDrop: 0,
      dropMat: film(),
      held: null, // { b, offset, z, target }
      time: 0,
    }),
    [list],
  )

  useEffect(() => {
    const ray = new Raycaster()
    const ndc = new Vector2()
    const p = new Vector3()
    const ball = new Sphere()
    const root = document.documentElement
    const aim = (e) => ray.setFromCamera(ndc.set((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2), camera)

    // The smallest bubble under the pointer: small ones stay reachable in front of the giants.
    const pick = (e) => {
      if (!isFree(e)) return null
      aim(e)
      let best = null
      sim.bubbles.forEach((b, i) => {
        if (b.state !== 'float' || (best && best.r <= b.r)) return
        ball.set(meshes.current[i].getWorldPosition(p), b.r)
        if (ray.ray.intersectsSphere(ball)) best = b
      })
      return best
    }
    // Pointer position on the plane where this bubble lives.
    const onPlane = (e, z, out) => {
      aim(e)
      const { origin, direction } = ray.ray
      return out.copy(direction).multiplyScalar((z - origin.z) / direction.z).add(origin)
    }

    let timer = 0
    let tap = null // the last click on a bubble, to notice a second one
    const grab = (b, e) => {
      const centre = meshes.current[sim.bubbles.indexOf(b)].getWorldPosition(new Vector3())
      const offset = onPlane(e, centre.z, new Vector3()).sub(centre)
      sim.held = { b, offset, z: centre.z, target: centre.clone() }
      b.v.set(0, 0, 0)
      b.wobble = 0.05
      root.classList.add('bubble-held')
    }
    const release = () => {
      clearTimeout(timer)
      sim.held = null
      root.classList.remove('bubble-held')
    }

    let press = null
    const down = (e) => {
      if (!e.isPrimary || e.button !== 0) return
      const b = pick(e)
      press = b && { b, x: e.clientX, y: e.clientY }
      if (!b) return
      if (e.pointerType === 'touch') timer = setTimeout(() => grab(b, e), HOLD_MS)
      else grab(b, e)
    }
    const move = (e) => {
      if (!e.isPrimary) return
      if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 8) {
        press.dragged = true
        if (!sim.held) clearTimeout(timer) // a swipe: let the page scroll
      }
      if (sim.held) onPlane(e, sim.held.z, sim.held.target).sub(sim.held.offset)
      else if (e.pointerType === 'mouse' && !e.buttons) root.classList.toggle('bubble-hover', Boolean(pick(e)))
    }
    const up = (e) => {
      if (!e.isPrimary) return
      release()
      if (press && !press.dragged) {
        const now = performance.now()
        if (tap?.b === press.b && now - tap.at < DOUBLE_MS) {
          press.b.state = 'pop'
          press.b.t = 0
          tap = null
          root.classList.remove('bubble-hover')
        } else {
          press.b.wobble = 0.07
          tap = { b: press.b, at: now }
        }
      }
      press = null
    }
    const cancel = () => {
      release()
      press = null
    }
    const keepPage = (e) => sim.held && e.cancelable && e.preventDefault() // no text selection, scrolling or long-press menu while holding

    window.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', cancel)
    window.addEventListener('blur', cancel)
    window.addEventListener('mousedown', keepPage)
    window.addEventListener('touchmove', keepPage, { passive: false })
    window.addEventListener('contextmenu', keepPage)
    return () => {
      cancel()
      root.classList.remove('bubble-hover')
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', cancel)
      window.removeEventListener('blur', cancel)
      window.removeEventListener('mousedown', keepPage)
      window.removeEventListener('touchmove', keepPage)
      window.removeEventListener('contextmenu', keepPage)
    }
  }, [camera, sim])

  const tmp = useMemo(() => new Vector3(), [])

  /** Half the visible width and height at depth z. */
  const extent = (z) => {
    const h = Math.tan((camera.fov * Math.PI) / 360) * (camera.position.z - z)
    return [h * camera.aspect, h]
  }

  const burst = (centre, r) => {
    for (let i = 0; i < PER_POP; i++) {
      const k = sim.nextDrop++ % DROPS
      const d = sim.drops[k]
      const angle = (i / PER_POP) * Math.PI * 2 + rand(-0.15, 0.15)
      const out = rand(0.8, 1.8) * (0.6 + r * 0.5)
      drops.current[k].position.set(centre.x + Math.cos(angle) * r, centre.y + Math.sin(angle) * r, centre.z)
      d.v.set(Math.cos(angle) * out, Math.sin(angle) * out + 0.6, 0)
      d.size = rand(0.035, 0.085) * Math.min(1.5, 0.7 + r * 0.6)
      d.life = 1
    }
  }

  // A new bubble somewhere else: big ones near the edges so they never cover the text, all of them away from the old spot and, if possible, not behind a card or another bubble.
  const reborn = (b) => {
    const [w, h] = extent(b.home.z)
    const old = b.home.clone()
    b.r = b.r0 * rand(0.8, 1.2)
    for (let n = 0; n < 30; n++) {
      const big = b.r > 2
      const x = big ? (Math.random() < 0.5 ? -1 : 1) * rand(0.7, 1.05) : rand(-0.85, 0.85)
      const y = rand(-0.8, 0.75)
      const covered = document.elementFromPoint(((x + 1) / 2) * window.innerWidth, ((1 - y) / 2) * window.innerHeight)?.closest(NOT_BUBBLE)
      g.current.worldToLocal(b.home.set(x * w, y * h, old.z))
      b.home.z = old.z
      const crowded = sim.bubbles.some((o) => o !== b && o.home.distanceTo(b.home) < (o.r + b.r) * 0.75)
      if (!covered && !crowded && b.home.distanceTo(old) > w * 0.5) break
    }
    b.v.set(0, 0, 0)
  }

  useFrame(({ pointer }, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    sim.time += dt
    const k = Math.min(1, dt * 1.5)
    g.current.rotation.y += (pointer.x * 0.1 - g.current.rotation.y) * k
    g.current.rotation.x += (-pointer.y * 0.06 - g.current.rotation.x) * k
    g.current.position.y = window.scrollY * 0.0012
    g.current.updateMatrixWorld()

    sim.bubbles.forEach((b, i) => {
      const m = meshes.current[i]
      const drift = Math.sin((sim.time * b.speed) / 4 + b.phase) * 0.36
      b.mat.uniforms.uTime.value = sim.time
      b.t += dt
      let size = 1
      let alpha = 1

      if (sim.held?.b === b) {
        g.current.worldToLocal(tmp.copy(sim.held.target))
        tmp.y -= drift
        tmp.z = b.home.z
        const before = b.home.clone()
        b.home.lerp(tmp, 1 - Math.exp(-dt * 14)) // follows with a soft lag, like something light
        b.v.lerp(before.subVectors(b.home, before).divideScalar(dt), 0.3).clampLength(0, 5)
      } else if (b.v.lengthSq() > 0.0001) {
        b.home.addScaledVector(b.v, dt)
        b.v.multiplyScalar(Math.exp(-dt * 3))
        const [w, h] = extent(b.home.z)
        const y0 = g.current.position.y
        b.home.x = Math.max(-w - b.r * 0.5, Math.min(w + b.r * 0.5, b.home.x))
        b.home.y = Math.max(-h - b.r * 0.5 - y0, Math.min(h + b.r * 0.5 - y0, b.home.y))
      }

      if (b.state === 'pop') {
        const q = Math.min(1, b.t / 0.13)
        size = 1 + q * 0.12
        alpha = 1 - q
        if (q === 1) {
          burst(m.getWorldPosition(tmp), b.r)
          b.state = 'gone'
          b.t = 0
        }
      } else if (b.state === 'gone') {
        alpha = 0
        if (b.t > 0.7) {
          reborn(b)
          b.state = 'grow'
          b.t = 0
        }
      }
      if (b.state === 'grow') {
        size = Math.max(0.001, elastic(b.t / 1.3))
        alpha = Math.min(1, b.t / 0.3)
        if (b.t >= 1.3) b.state = 'float'
      }

      b.wobble *= Math.exp(-dt * 2.6)
      const pull = Math.min(0.12, b.v.length() * 0.012)
      const w = Math.sin(sim.time * 17) * b.wobble
      const along = Math.abs(b.v.x) > Math.abs(b.v.y) ? pull : -pull
      m.position.set(b.home.x, b.home.y + drift, b.home.z)
      m.scale.set(b.r * size * (1 + w + along), b.r * size * (1 - w - along), b.r * size)
      m.visible = alpha > 0
      b.mat.uniforms.uAlpha.value = alpha
    })

    sim.dropMat.uniforms.uTime.value = sim.time
    sim.dropMat.uniforms.uAlpha.value = 2.4 // tiny films are nearly invisible otherwise
    sim.drops.forEach((d, i) => {
      const m = drops.current[i]
      m.visible = d.life > 0
      if (!m.visible) return
      d.life -= dt * 1.35
      d.v.y -= dt * 3.2
      d.v.multiplyScalar(Math.exp(-dt * 1.2))
      m.position.addScaledVector(d.v, dt)
      m.scale.setScalar(Math.max(0.0001, d.size * Math.min(1, d.life * 2)))
    })
  })

  return (
    <>
      <group ref={g}>
        {sim.bubbles.map((b, i) => (
          <mesh key={i} ref={(m) => void (meshes.current[i] = m)} material={b.mat}>
            <sphereGeometry args={[1, 96, 96]} />
          </mesh>
        ))}
      </group>
      {sim.drops.map((_, i) => (
        <mesh key={i} ref={(m) => void (drops.current[i] = m)} material={sim.dropMat} visible={false}>
          <sphereGeometry args={[1, 14, 14]} />
        </mesh>
      ))}
    </>
  )
}

export default function Bubbles() {
  const list = useMemo(() => (window.innerWidth < 720 ? ALL.slice(0, 5).map(([x, y, z, s]) => [x * 0.5, y * 1.25, z, s * 0.8]) : ALL), [])
  return (
    <div className="bubbles" aria-hidden="true">
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 9], fov: 45 }} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}>
        <Scene list={list} />
      </Canvas>
    </div>
  )
}
