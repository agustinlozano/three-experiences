"use client"

import { useRef } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import * as THREE from "three"
import { useSceneStore } from "@/store/scene-store"
import { SECTIONS } from "@/lib/experience-manifest"
import { damp } from "@/lib/three-utils"

const _pos = new THREE.Vector3()
const _look = new THREE.Vector3()
const _up = new THREE.Vector3(0, 1, 0)

export function CameraRig() {
  const { camera } = useThree()
  const cam = camera as THREE.PerspectiveCamera

  const mousePosition = useSceneStore((s) => s.mousePosition)
  const sectionIndex = useSceneStore((s) => s.sectionIndex)
  const sectionProgress = useSceneStore((s) => s.sectionProgress)
  const reducedMotion = useSceneStore((s) => s.reducedMotion)

  // Smooth refs
  const curPos = useRef(new THREE.Vector3(0, 0, 9))
  const curLook = useRef(new THREE.Vector3(0, 0, 0))
  const curFov = useRef(58)
  const curRoll = useRef(0)

  useFrame((_state, delta) => {
    const cur = SECTIONS[sectionIndex]
    const next = SECTIONS[Math.min(sectionIndex + 1, SECTIONS.length - 1)]
    if (!cur || !next) return

    const t = sectionProgress

    // Interpolate camera preset values between current and next section
    const targetPos = _pos.set(
      cur.camera.position[0] +
        (next.camera.position[0] - cur.camera.position[0]) * t,
      cur.camera.position[1] +
        (next.camera.position[1] - cur.camera.position[1]) * t,
      cur.camera.position[2] +
        (next.camera.position[2] - cur.camera.position[2]) * t
    )
    const targetLook = _look.set(
      cur.camera.lookAt[0] + (next.camera.lookAt[0] - cur.camera.lookAt[0]) * t,
      cur.camera.lookAt[1] + (next.camera.lookAt[1] - cur.camera.lookAt[1]) * t,
      cur.camera.lookAt[2] + (next.camera.lookAt[2] - cur.camera.lookAt[2]) * t
    )
    const targetFov = cur.camera.fov + (next.camera.fov - cur.camera.fov) * t
    const targetRoll =
      cur.camera.roll + (next.camera.roll - cur.camera.roll) * t

    // Mouse parallax (secondary, subtle)
    const parallaxX = reducedMotion ? 0 : mousePosition.x * 0.25
    const parallaxY = reducedMotion ? 0 : mousePosition.y * 0.15

    // Damp toward targets
    const speed = reducedMotion ? 1.5 : 3.5
    curPos.current.lerp(
      new THREE.Vector3(
        targetPos.x + parallaxX,
        targetPos.y + parallaxY,
        targetPos.z
      ),
      1 - Math.exp(-speed * delta)
    )
    curLook.current.lerp(targetLook, 1 - Math.exp(-speed * delta))
    curFov.current = damp(curFov.current, targetFov, speed, delta)
    curRoll.current = damp(
      curRoll.current,
      reducedMotion ? 0 : targetRoll,
      speed,
      delta
    )

    cam.position.copy(curPos.current)
    // eslint-disable-next-line react-hooks/immutability
    cam.fov = curFov.current
    cam.updateProjectionMatrix()

    // Apply lookAt then roll via up-vector tilt
    cam.lookAt(curLook.current)
    if (!reducedMotion && Math.abs(curRoll.current) > 0.0001) {
      const right = new THREE.Vector3().crossVectors(
        new THREE.Vector3()
          .subVectors(curLook.current, curPos.current)
          .normalize(),
        _up
      )
      const tiltedUp = new THREE.Vector3()
        .copy(_up)
        .addScaledVector(right, -curRoll.current)
        .normalize()
      cam.up.copy(tiltedUp)
      cam.lookAt(curLook.current)
    } else {
      cam.up.copy(_up)
    }
  })

  return null
}
