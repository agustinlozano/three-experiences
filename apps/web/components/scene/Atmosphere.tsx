"use client"

import { useRef, useMemo } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { useSceneStore } from "@/store/scene-store"
import { SECTIONS } from "@/lib/experience-manifest"
import { damp } from "@/lib/three-utils"

// Far-field dust (very large, very slow, very faint)
const DUST_COUNT = 800

export function Atmosphere() {
  const dustRef = useRef<THREE.Points>(null)
  const fogRef = useRef<THREE.Fog | null>(null)
  const sectionIndex = useSceneStore((s) => s.sectionIndex)
  const sectionProgress = useSceneStore((s) => s.sectionProgress)
  const qualityTier = useSceneStore((s) => s.qualityTier)

  const count =
    qualityTier === "low"
      ? Math.floor(DUST_COUNT * 0.4)
      : qualityTier === "medium"
        ? Math.floor(DUST_COUNT * 0.7)
        : DUST_COUNT

  const { positions, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const speeds = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      // eslint-disable-next-line react-hooks/purity
      positions[i3] = (Math.random() - 0.5) * 30
      // eslint-disable-next-line react-hooks/purity
      positions[i3 + 1] = (Math.random() - 0.5) * 20
      // eslint-disable-next-line react-hooks/purity
      positions[i3 + 2] = -5 - Math.random() * 10
      // eslint-disable-next-line react-hooks/purity
      speeds[i] = 0.005 + Math.random() * 0.01
    }
    return { positions, speeds }
  }, [count])

  // Stable initial buffer for JSX — data mutated in useFrame via dustRef.current.geometry
  const initialDustPositions = useMemo(
    () => new Float32Array(positions),
    [positions]
  )

  // Drift state ref (not tied to React render cycle)
  const driftRef = useRef(new Float32Array(positions))
  driftRef.current =
    driftRef.current.length === count * 3
      ? driftRef.current
      : new Float32Array(positions)

  // Fog interpolation refs
  const fogColorRef = useRef(new THREE.Color())
  const fogNearRef = useRef(10)
  const fogFarRef = useRef(22)

  useFrame((_state, delta) => {
    // Drift dust particles gently upward
    if (dustRef.current) {
      const lp = driftRef.current
      for (let i = 0; i < count; i++) {
        const yIdx = i * 3 + 1
        lp[yIdx] = (lp[yIdx] ?? 0) + (speeds[i] ?? 0) * delta * 10
        if ((lp[yIdx] ?? 0) > 10) lp[yIdx] = -10
      }
      const posAttr = dustRef.current.geometry.getAttribute(
        "position"
      ) as THREE.BufferAttribute
      posAttr.set(lp)
      posAttr.needsUpdate = true
    }

    // Animate fog toward current section's fog preset
    const cur = SECTIONS[sectionIndex]
    const next = SECTIONS[Math.min(sectionIndex + 1, SECTIONS.length - 1)]
    if (!cur || !next) return

    const targetColor = new THREE.Color(cur.lights.fogColor).lerp(
      new THREE.Color(next.lights.fogColor),
      sectionProgress
    )
    const targetNear =
      cur.lights.fogNear +
      (next.lights.fogNear - cur.lights.fogNear) * sectionProgress
    const targetFar =
      cur.lights.fogFar +
      (next.lights.fogFar - cur.lights.fogFar) * sectionProgress

    fogColorRef.current.lerp(targetColor, delta * 2)
    fogNearRef.current = damp(fogNearRef.current, targetNear, 2, delta)
    fogFarRef.current = damp(fogFarRef.current, targetFar, 2, delta)

    if (fogRef.current) {
      const fog = fogRef.current as THREE.Fog
      fog.color.copy(fogColorRef.current)
      fog.near = fogNearRef.current
      fog.far = fogFarRef.current
    }
  })

  return (
    <>
      <fog ref={fogRef} attach="fog" args={["#050508", 10, 22]} />
      <points ref={dustRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[initialDustPositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.025}
          color="#334466"
          transparent
          opacity={0.25}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </>
  )
}
