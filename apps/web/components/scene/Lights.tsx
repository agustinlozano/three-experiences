"use client"

import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { useSceneStore } from "@/store/scene-store"
import { SECTIONS } from "@/lib/experience-manifest"
import { damp } from "@/lib/three-utils"

export function Lights() {
  const ambientRef = useRef<THREE.AmbientLight>(null)
  const primaryRef = useRef<THREE.PointLight>(null)
  const accentRef = useRef<THREE.PointLight>(null)

  const sectionIndex = useSceneStore((s) => s.sectionIndex)
  const sectionProgress = useSceneStore((s) => s.sectionProgress)

  // Mutable color refs to avoid creating new THREE.Color each frame
  const ambientColor = useRef(new THREE.Color())
  const primaryColor = useRef(new THREE.Color())
  const accentColor = useRef(new THREE.Color())

  useFrame((_state, delta) => {
    const cur = SECTIONS[sectionIndex]
    const next = SECTIONS[Math.min(sectionIndex + 1, SECTIONS.length - 1)]
    if (!cur || !next) return

    const t = sectionProgress

    // Interpolate colors
    const targetAmbient = new THREE.Color(cur.lights.ambientColor).lerp(
      new THREE.Color(next.lights.ambientColor),
      t
    )
    const targetPrimary = new THREE.Color(cur.lights.primaryColor).lerp(
      new THREE.Color(next.lights.primaryColor),
      t
    )
    const targetAccent = new THREE.Color(cur.lights.accentColor).lerp(
      new THREE.Color(next.lights.accentColor),
      t
    )

    ambientColor.current.lerp(targetAmbient, delta * 3)
    primaryColor.current.lerp(targetPrimary, delta * 3)
    accentColor.current.lerp(targetAccent, delta * 3)

    if (ambientRef.current) {
      ambientRef.current.color.copy(ambientColor.current)
      const targetIntensity =
        cur.lights.ambientIntensity +
        (next.lights.ambientIntensity - cur.lights.ambientIntensity) * t
      ambientRef.current.intensity = damp(
        ambientRef.current.intensity,
        targetIntensity,
        3,
        delta
      )
    }

    if (primaryRef.current) {
      primaryRef.current.color.copy(primaryColor.current)
      const targetIntensity =
        cur.lights.primaryIntensity +
        (next.lights.primaryIntensity - cur.lights.primaryIntensity) * t
      primaryRef.current.intensity = damp(
        primaryRef.current.intensity,
        targetIntensity,
        3,
        delta
      )

      const [px, py, pz] = [
        cur.lights.primaryPosition[0] +
          (next.lights.primaryPosition[0] - cur.lights.primaryPosition[0]) * t,
        cur.lights.primaryPosition[1] +
          (next.lights.primaryPosition[1] - cur.lights.primaryPosition[1]) * t,
        cur.lights.primaryPosition[2] +
          (next.lights.primaryPosition[2] - cur.lights.primaryPosition[2]) * t,
      ]
      primaryRef.current.position.set(
        damp(primaryRef.current.position.x, px, 2, delta),
        damp(primaryRef.current.position.y, py, 2, delta),
        damp(primaryRef.current.position.z, pz, 2, delta)
      )
    }

    if (accentRef.current) {
      accentRef.current.color.copy(accentColor.current)
      const targetIntensity =
        cur.lights.accentIntensity +
        (next.lights.accentIntensity - cur.lights.accentIntensity) * t
      accentRef.current.intensity = damp(
        accentRef.current.intensity,
        targetIntensity,
        3,
        delta
      )
    }
  })

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.3} />
      <pointLight
        ref={primaryRef}
        position={[4, 6, 4]}
        intensity={1.0}
        distance={30}
        decay={2}
      />
      <pointLight
        ref={accentRef}
        position={[-6, -4, -4]}
        intensity={0.4}
        distance={25}
        decay={2}
      />
    </>
  )
}
