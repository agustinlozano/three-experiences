"use client"

import { useRef, useMemo } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { useSceneStore } from "@/store/scene-store"
import { SECTIONS } from "@/lib/experience-manifest"
import { damp, mapRange } from "@/lib/three-utils"
import type { HeroPreset } from "@/lib/experience-types"

// ─── Particle counts per quality tier ─────────────────────────────────────

const BASE_COUNT = 5000

const TIER_MULTIPLIER: Record<string, number> = {
  high: 1.0,
  medium: 0.55,
  low: 0.28,
}

// ─── Shape generators ──────────────────────────────────────────────────────

function buildPositions(
  preset: HeroPreset,
  count: number,
  buf: Float32Array
): void {
  const { shape, radius } = preset
  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    switch (shape) {
      case "sphere": {
        const theta = Math.random() * Math.PI * 2
        const phi = Math.acos(2 * Math.random() - 1)
        const r = radius * (0.6 + Math.random() * 0.4)
        buf[i3] = r * Math.sin(phi) * Math.cos(theta)
        buf[i3 + 1] = r * Math.sin(phi) * Math.sin(theta)
        buf[i3 + 2] = r * Math.cos(phi)
        break
      }
      case "ring": {
        const angle = Math.random() * Math.PI * 2
        const r = radius + (Math.random() - 0.5) * 0.5
        const y = (Math.random() - 0.5) * 0.3
        buf[i3] = r * Math.cos(angle)
        buf[i3 + 1] = y
        buf[i3 + 2] = r * Math.sin(angle)
        break
      }
      case "lattice": {
        const side = Math.ceil(Math.cbrt(count))
        const ix = i % side
        const iy = Math.floor(i / side) % side
        const iz = Math.floor(i / (side * side)) % side
        const step = (radius * 2) / side
        buf[i3] = -radius + ix * step + (Math.random() - 0.5) * step * 0.3
        buf[i3 + 1] = -radius + iy * step + (Math.random() - 0.5) * step * 0.3
        buf[i3 + 2] = -radius + iz * step + (Math.random() - 0.5) * step * 0.3
        break
      }
      case "orbit": {
        const orbitIndex = i % 3
        const orbitRadius = radius * (0.5 + orbitIndex * 0.25)
        const angle = Math.random() * Math.PI * 2
        const tilt = (orbitIndex - 1) * 0.4
        buf[i3] = orbitRadius * Math.cos(angle)
        buf[i3 + 1] =
          orbitRadius * Math.sin(angle) * Math.sin(tilt) +
          (Math.random() - 0.5) * 0.15
        buf[i3 + 2] = orbitRadius * Math.sin(angle) * Math.cos(tilt)
        break
      }
      case "burst": {
        const theta2 = Math.random() * Math.PI * 2
        const phi2 = Math.random() * Math.PI
        const r2 = Math.pow(Math.random(), 0.4) * radius
        buf[i3] = r2 * Math.sin(phi2) * Math.cos(theta2)
        buf[i3 + 1] = r2 * Math.sin(phi2) * Math.sin(theta2)
        buf[i3 + 2] = r2 * Math.cos(phi2)
        break
      }
    }
  }
}

function hexToRgb(hex: string): [number, number, number] {
  const c = new THREE.Color(hex)
  return [c.r, c.g, c.b]
}

function buildColors(
  preset: HeroPreset,
  count: number,
  buf: Float32Array
): void {
  const [arR, arG, arB] = hexToRgb(preset.colorA)
  const [brR, brG, brB] = hexToRgb(preset.colorB)
  for (let i = 0; i < count; i++) {
    const t = Math.random()
    const i3 = i * 3
    buf[i3] = arR + (brR - arR) * t
    buf[i3 + 1] = arG + (brG - arG) * t
    buf[i3 + 2] = arB + (brB - arB) * t
  }
}

// ─── Component ─────────────────────────────────────────────────────────────

export function HeroSystem() {
  const meshRef = useRef<THREE.Points>(null)
  const sectionIndex = useSceneStore((s) => s.sectionIndex)
  const sectionProgress = useSceneStore((s) => s.sectionProgress)
  const mousePosition = useSceneStore((s) => s.mousePosition)
  const qualityTier = useSceneStore((s) => s.qualityTier)
  const reducedMotion = useSceneStore((s) => s.reducedMotion)

  const count = Math.floor(BASE_COUNT * (TIER_MULTIPLIER[qualityTier] ?? 1.0))

  // Build two sets of positions/colors for from/to morph
  const { posA, posB, colA, colB } = useMemo(() => {
    const posA = new Float32Array(count * 3)
    const posB = new Float32Array(count * 3)
    const colA = new Float32Array(count * 3)
    const colB = new Float32Array(count * 3)

    const fromPreset = SECTIONS[sectionIndex]?.hero ?? SECTIONS[0]!.hero
    const toPreset =
      SECTIONS[Math.min(sectionIndex + 1, SECTIONS.length - 1)]?.hero ??
      fromPreset

    buildPositions(fromPreset, count, posA)
    buildPositions(toPreset, count, posB)
    buildColors(fromPreset, count, colA)
    buildColors(toPreset, count, colB)

    return { posA, posB, colA, colB }
  }, [sectionIndex, count])

  // Stable initial buffers for JSX render — data updated in useFrame via geo.getAttribute
  const initialPositions = useMemo(() => new Float32Array(count * 3), [count])
  const initialColors = useMemo(() => new Float32Array(count * 3), [count])

  // Internal rotation ref
  const rotY = useRef(0)
  const rotX = useRef(0)

  useFrame((_state, delta) => {
    if (!meshRef.current) return

    const t = sectionProgress
    const speed = SECTIONS[sectionIndex]?.hero.speed ?? 0.2

    // Interpolate directly into the THREE.js BufferAttribute arrays
    const geo = meshRef.current.geometry
    const posAttr = geo.getAttribute("position") as THREE.BufferAttribute
    const colAttr = geo.getAttribute("color") as THREE.BufferAttribute
    const posArr = posAttr.array as Float32Array
    const colArr = colAttr.array as Float32Array
    for (let i = 0; i < count * 3; i++) {
      posArr[i] = posA[i]! + (posB[i]! - posA[i]!) * t
      colArr[i] = colA[i]! + (colB[i]! - colA[i]!) * t
    }
    posAttr.needsUpdate = true
    colAttr.needsUpdate = true

    if (!reducedMotion) {
      // Auto-rotation
      rotY.current += delta * speed * 0.3
      rotX.current = damp(rotX.current, mousePosition.y * 0.08, 3, delta)
      meshRef.current.rotation.y = damp(
        meshRef.current.rotation.y,
        rotY.current + mousePosition.x * 0.06,
        4,
        delta
      )
      meshRef.current.rotation.x = damp(
        meshRef.current.rotation.x,
        rotX.current,
        4,
        delta
      )
    }

    // Global scale breathes subtly
    const targetScale = mapRange(sectionProgress, 0, 1, 1.0, 1.05)
    meshRef.current.scale.setScalar(
      damp(meshRef.current.scale.x, targetScale, 2, delta)
    )
  })

  const currentPreset = SECTIONS[sectionIndex]?.hero ?? SECTIONS[0]!.hero

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[initialPositions, 3]}
        />
        <bufferAttribute attach="attributes-color" args={[initialColors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={currentPreset.particleSize * (qualityTier === "low" ? 1.3 : 1)}
        vertexColors
        transparent
        opacity={0.9}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
