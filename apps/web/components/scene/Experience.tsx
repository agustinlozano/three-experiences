"use client"

import { Canvas } from "@react-three/fiber"
import { Stats } from "@react-three/drei"
import { Lights } from "./Lights"
import { CameraRig } from "./CameraRig"
import { ParticleField } from "./ParticleField"

const isDev = process.env.NODE_ENV === "development"

export function Experience() {
  return (
    <Canvas
      camera={{ position: [0, 0, 8], fov: 60, near: 0.1, far: 100 }}
      gl={{ antialias: true, alpha: false }}
      dpr={[1, 2]}
      className="!fixed inset-0"
    >
      <color attach="background" args={["#050508"]} />
      <fog attach="fog" args={["#050508", 8, 20]} />
      <Lights />
      <CameraRig />
      <ParticleField />
      {isDev && <Stats />}
    </Canvas>
  )
}
