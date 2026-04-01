"use client"

import { useRef, useMemo } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { useSceneStore } from "@/store/scene-store"
import { damp } from "@/lib/three-utils"

// ─── Wireframe ring (visible in structure phase) ───────────────────────────

function StructureRing() {
  const ref = useRef<THREE.Mesh>(null)
  const sectionIndex = useSceneStore((s) => s.sectionIndex)
  const sectionProgress = useSceneStore((s) => s.sectionProgress)
  const reducedMotion = useSceneStore((s) => s.reducedMotion)

  const targetOpacity =
    sectionIndex === 2
      ? 0.35 - sectionProgress * 0.3
      : sectionIndex === 1
        ? sectionProgress * 0.2
        : 0

  const opacityRef = useRef(0)

  useFrame((_state, delta) => {
    if (!ref.current) return
    opacityRef.current = damp(opacityRef.current, targetOpacity, 3, delta)
    const mat = ref.current.material as THREE.MeshBasicMaterial
    mat.opacity = opacityRef.current
    if (!reducedMotion) {
      ref.current.rotation.z += delta * 0.05
      ref.current.rotation.x += delta * 0.02
    }
  })

  return (
    <mesh ref={ref}>
      <torusGeometry args={[3.2, 0.008, 4, 128]} />
      <meshBasicMaterial color="#0099dd" transparent wireframe />
    </mesh>
  )
}

// ─── Pulsing shell (visible in insight phase) ─────────────────────────────

function InsightShell() {
  const ref = useRef<THREE.Mesh>(null)
  const sectionIndex = useSceneStore((s) => s.sectionIndex)

  const opacityRef = useRef(0)

  useFrame((_state, delta) => {
    if (!ref.current) return
    const pulse = 0.08 + Math.sin(Date.now() * 0.0015) * 0.03
    const base = sectionIndex === 3 ? pulse : 0
    opacityRef.current = damp(opacityRef.current, base, 2, delta)
    const mat = ref.current.material as THREE.MeshBasicMaterial
    mat.opacity = opacityRef.current

    // Slight scale breathe
    const s = 1 + Math.sin(Date.now() * 0.0008) * 0.02
    ref.current.scale.setScalar(damp(ref.current.scale.x, s, 1.5, delta))
  })

  return (
    <mesh ref={ref}>
      <icosahedronGeometry args={[2.8, 1]} />
      <meshBasicMaterial color="#00aaff" transparent wireframe />
    </mesh>
  )
}

// ─── Micro-point ring (emergence accent) ──────────────────────────────────

function EmergenceAccent() {
  const pointsRef = useRef<THREE.Points>(null)
  const sectionIndex = useSceneStore((s) => s.sectionIndex)
  const sectionProgress = useSceneStore((s) => s.sectionProgress)
  const reducedMotion = useSceneStore((s) => s.reducedMotion)

  const targetOpacity = sectionIndex === 1 ? 0.4 - sectionProgress * 0.35 : 0
  const opacityRef = useRef(0)

  useFrame((_state, delta) => {
    if (!pointsRef.current) return
    opacityRef.current = damp(opacityRef.current, targetOpacity, 3, delta)
    const mat = pointsRef.current.material as THREE.PointsMaterial
    mat.opacity = opacityRef.current
    if (!reducedMotion) {
      pointsRef.current.rotation.y += delta * 0.12
    }
  })

  // Small circle of dots — stable, built once
  const positions = useMemo(() => {
    const count = 64
    const buf = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2
      buf[i * 3] = Math.cos(a) * 3.6
      // eslint-disable-next-line react-hooks/purity
      buf[i * 3 + 1] = (Math.random() - 0.5) * 0.1
      buf[i * 3 + 2] = Math.sin(a) * 3.6
    }
    return buf
  }, [])

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        color="#0066ff"
        transparent
        opacity={0}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

// ─── Root export ───────────────────────────────────────────────────────────

export function Accents() {
  const qualityTier = useSceneStore((s) => s.qualityTier)
  if (qualityTier === "low") return null
  return (
    <>
      <EmergenceAccent />
      <StructureRing />
      <InsightShell />
    </>
  )
}
