"use client"

// Particle field stub — will be fleshed out with GLSL shaders and morph targets.
// For now renders a simple Points cloud so we can verify the pipeline works.

import { useRef, useMemo } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { useSceneStore } from "@/store/scene-store"
import { damp } from "@/lib/three-utils"

const PARTICLE_COUNT = 4000

export function ParticleField() {
  const meshRef = useRef<THREE.Points>(null)
  const scrollProgress = useSceneStore((s) => s.scrollProgress)
  const mousePosition = useSceneStore((s) => s.mousePosition)
  const rotationY = useRef(0)

  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3)
    const colors = new Float32Array(PARTICLE_COUNT * 3)

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3
      // Random sphere distribution
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const r = 2 + Math.random() * 2

      positions[i3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      positions[i3 + 2] = r * Math.cos(phi)

      // Cool blue → white gradient
      colors[i3] = 0.4 + Math.random() * 0.4
      colors[i3 + 1] = 0.6 + Math.random() * 0.3
      colors[i3 + 2] = 0.9 + Math.random() * 0.1
    }
    return { positions, colors }
  }, [])

  useFrame((_state, delta) => {
    if (!meshRef.current) return

    // Slow auto-rotation, nudged by mouse X
    rotationY.current = damp(
      rotationY.current,
      rotationY.current + 0.002 + mousePosition.x * 0.005,
      6,
      delta,
    )
    meshRef.current.rotation.y += 0.002 + mousePosition.x * 0.003
    meshRef.current.rotation.x += 0.0005

    // Scale grows slightly with scroll
    const scale = 1 + scrollProgress * 0.4
    meshRef.current.scale.setScalar(damp(meshRef.current.scale.x, scale, 3, delta))
  })

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.015}
        vertexColors
        transparent
        opacity={0.85}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  )
}
