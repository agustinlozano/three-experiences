"use client"

import { useEffect, useCallback } from "react"
import { Canvas } from "@react-three/fiber"
import { Stats } from "@react-three/drei"
import { Lights } from "./Lights"
import { CameraRig } from "./CameraRig"
import { HeroSystem } from "./HeroSystem"
import { Atmosphere } from "./Atmosphere"
import { Accents } from "./Accents"
import { PostFX } from "./PostFX"
import { useSceneStore } from "@/store/scene-store"

const isDev = process.env.NODE_ENV === "development"

function SceneReady() {
  const setLoaded = useSceneStore((s) => s.setLoaded)
  // Called after the first frame is rendered
  useEffect(() => {
    setLoaded(true)
  }, [setLoaded])
  return null
}

export function Experience() {
  const qualityTier = useSceneStore((s) => s.qualityTier)

  const dpr: [number, number] =
    qualityTier === "high"
      ? [1, 2]
      : qualityTier === "medium"
        ? [1, 1.5]
        : [1, 1]

  const handleCreated = useCallback(() => {
    // Canvas is initialised — SceneReady will fire isLoaded after first frame
  }, [])

  return (
    <Canvas
      camera={{ position: [0, 0, 9], fov: 58, near: 0.1, far: 100 }}
      gl={{
        antialias: qualityTier !== "low",
        alpha: false,
        powerPreference: "high-performance",
      }}
      dpr={dpr}
      className="!fixed inset-0"
      onCreated={handleCreated}
    >
      <color attach="background" args={["#050508"]} />
      <Atmosphere />
      <Lights />
      <CameraRig />
      <HeroSystem />
      <Accents />
      <PostFX />
      <SceneReady />
      {isDev && <Stats />}
    </Canvas>
  )
}
