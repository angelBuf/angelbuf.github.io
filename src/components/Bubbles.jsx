import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Float, Lightformer } from '@react-three/drei'

// Positions spread wide so the bubbles frame the content instead of sitting behind the text.
const ALL = [
  [-4.6, 2.2, -1, 1.15], [4.4, 2.6, -2, 0.9], [5.2, -1.6, 0, 1.35], [-5.4, -2.4, -2, 1.0],
  [-1.8, -3.4, -4, 0.7], [2.2, 0.2, -5, 0.6], [-2.6, 3.6, -6, 0.55], [1.2, 3.4, -3, 0.45],
  [-6.8, 0.4, -5, 0.8], [7.2, 0.8, -6, 0.75], [0.4, -2.2, -7, 0.9], [3.4, -3.6, -3, 0.5],
]

function Bubble({ position, scale, speed }) {
  return (
    <Float speed={speed} rotationIntensity={0.6} floatIntensity={1.6} floatingRange={[-0.35, 0.35]}>
      <mesh position={position} scale={scale}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshPhysicalMaterial
          color="#9d6bff"
          emissive="#2a0d6e"
          roughness={0.08}
          metalness={0.05}
          clearcoat={1}
          clearcoatRoughness={0.04}
          iridescence={1}
          iridescenceIOR={1.6}
          iridescenceThicknessRange={[200, 900]}
          sheen={1}
          sheenColor="#ff9be9"
          envMapIntensity={1.6}
          transparent
          opacity={0.92}
        />
      </mesh>
    </Float>
  )
}

function Rig({ children }) {
  const g = useRef()
  // Slow parallax toward the pointer.
  useFrame(({ pointer }, dt) => {
    const k = Math.min(1, dt * 1.5)
    g.current.rotation.y += (pointer.x * 0.12 - g.current.rotation.y) * k
    g.current.rotation.x += (-pointer.y * 0.08 - g.current.rotation.x) * k
    g.current.position.y = -window.scrollY * 0.0015
  })
  return <group ref={g}>{children}</group>
}

export default function Bubbles() {
  const list = useMemo(() => (window.innerWidth < 720 ? ALL.slice(0, 6).map(([x, y, z, s]) => [x * 0.45, y * 1.2, z, s * 0.75]) : ALL), [])
  return (
    <div className="bubbles" aria-hidden="true">
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 9], fov: 45 }} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[4, 6, 5]} intensity={2.4} color="#f3e9ff" />
        <Rig>
          {list.map(([x, y, z, s], i) => (
            <Bubble key={i} position={[x, y, z]} scale={s} speed={0.8 + (i % 4) * 0.35} />
          ))}
        </Rig>
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={3} color="#ffffff" position={[0, 5, -6]} scale={[10, 2, 1]} />
          <Lightformer form="rect" intensity={2.5} color="#c9b6ff" position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
          <Lightformer form="rect" intensity={2} color="#ff4fd8" position={[6, -1, 2]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} />
          <Lightformer form="ring" intensity={2} color="#7b3cff" position={[0, -4, 4]} scale={4} />
        </Environment>
      </Canvas>
    </div>
  )
}
