"use client"

import { useRef } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import type { PerspectiveCamera } from "three"
import { useSceneStore } from "@/store/scene-store"
import { damp } from "@/lib/three-utils"

// Camera waypoints per section [x, y, z]
const WAYPOINTS: [number, number, number][] = [
  [0, 0, 8],
  [2, 1, 6],
  [-2, 0.5, 5],
  [0, -1, 7],
  [0, 0, 4],
]

export function CameraRig() {
  const { camera } = useThree()
  const cam = camera as PerspectiveCamera
  const mousePosition = useSceneStore((s) => s.mousePosition)
  const scrollProgress = useSceneStore((s) => s.scrollProgress)
  const activeSection = useSceneStore((s) => s.activeSection)
  const currentX = useRef(0)
  const currentY = useRef(0)
  const currentZ = useRef(8)

  useFrame((_state, delta) => {
    const target = WAYPOINTS[activeSection] ?? WAYPOINTS[0]!

    // Mouse parallax offset (subtle)
    const parallaxX = mousePosition.x * 0.3
    const parallaxY = mousePosition.y * 0.2

    // Blend between waypoint and mouse offset
    currentX.current = damp(currentX.current, target[0] + parallaxX, 4, delta)
    currentY.current = damp(currentY.current, target[1] + parallaxY, 4, delta)
    currentZ.current = damp(currentZ.current, target[2], 3, delta)

    cam.position.set(currentX.current, currentY.current, currentZ.current)
    cam.lookAt(0, 0, 0)

    // Subtle FOV pulse on scroll
    cam.fov = damp(cam.fov, 60 + scrollProgress * 10, 2, delta)
    cam.updateProjectionMatrix()
  })

  return null
}
