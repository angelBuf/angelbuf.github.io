import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import { Color, FrontSide, ShaderMaterial } from 'three'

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

// Soap film: transparent centre, rim brightness by Fresnel, rainbow thin-film tinted toward purple, two soft highlights.
const fragmentShader = /* glsl */ `
  uniform float uTime; uniform vec3 uTint;
  varying vec3 vN; varying vec3 vV; varying vec3 vW;
  void main() {
    vec3 n = normalize(vN); vec3 v = normalize(vV);
    float f = 1.0 - clamp(dot(n, v), 0.0, 1.0);
    float rim = pow(f, 2.1);
    float t = f * 2.0 + vW.y * 0.12 + vW.x * 0.05 + uTime * 0.035;
    vec3 film = 0.5 + 0.5 * cos(6.28318 * (t + vec3(0.0, 0.33, 0.67)));
    vec3 col = mix(uTint, film, 0.45);
    vec3 r = reflect(-v, n);
    float s = pow(max(dot(r, normalize(vec3(-0.5, 0.8, 0.6))), 0.0), 70.0) * 0.8
            + pow(max(dot(r, normalize(vec3(0.7, -0.4, 0.5))), 0.0), 24.0) * 0.18;
    float a = rim * 0.9 + 0.03 + s;
    gl_FragColor = vec4(col * (rim * 2.1 + 0.14) + s, clamp(a, 0.0, 1.0));
  }`

function Scene({ list }) {
  const g = useRef()
  const mat = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: { uTime: { value: 0 }, uTint: { value: new Color('#8f5bff') } },
        transparent: true,
        depthWrite: false,
        side: FrontSide,
      }),
    [],
  )
  useFrame(({ pointer, clock }, dt) => {
    mat.uniforms.uTime.value = clock.elapsedTime
    const k = Math.min(1, dt * 1.5)
    g.current.rotation.y += (pointer.x * 0.1 - g.current.rotation.y) * k
    g.current.rotation.x += (-pointer.y * 0.06 - g.current.rotation.x) * k
    g.current.position.y = window.scrollY * 0.0012
  })
  return (
    <group ref={g}>
      {list.map(([x, y, z, s], i) => (
        <Float key={i} speed={0.6 + (i % 3) * 0.3} rotationIntensity={0.3} floatIntensity={1.2} floatingRange={[-0.3, 0.3]}>
          <mesh position={[x, y, z]} scale={s} material={mat}>
            <sphereGeometry args={[1, 96, 96]} />
          </mesh>
        </Float>
      ))}
    </group>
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
