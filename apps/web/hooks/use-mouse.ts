"use client"

import { useEffect } from "react"
import { useSceneStore } from "@/store/scene-store"

export function useMouse() {
  const setMousePosition = useSceneStore((s) => s.setMousePosition)

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Normalize to -1..1 range
      const x = (e.clientX / window.innerWidth) * 2 - 1
      const y = -((e.clientY / window.innerHeight) * 2 - 1)
      setMousePosition(x, y)
    }

    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [setMousePosition])
}
