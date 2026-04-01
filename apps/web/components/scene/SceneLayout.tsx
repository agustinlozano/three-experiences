"use client"

import dynamic from "next/dynamic"
import { useRef } from "react"
import { useScroll } from "@/hooks/use-scroll"
import { useMouse } from "@/hooks/use-mouse"
import { useQuality } from "@/hooks/use-quality"
import { NarrativeOverlay } from "@/components/NarrativeOverlay"
import { LoadingScreen } from "@/components/LoadingScreen"

const Experience = dynamic(
  () => import("@/components/scene/Experience").then((m) => m.Experience),
  { ssr: false },
)

export function SceneLayout() {
  const scrollDriverRef = useRef<HTMLDivElement>(null)

  // Initialise quality tier and reducedMotion detection
  useQuality()
  // Wire up GSAP ScrollTrigger → Zustand store
  useScroll(scrollDriverRef)
  // Wire up mouse → Zustand store
  useMouse()

  return (
    <>
      {/* Loading screen — covers canvas during initialisation */}
      <LoadingScreen />

      {/* Fixed 3D canvas — renders behind everything */}
      <Experience />

      {/* Narrative HTML overlay */}
      <NarrativeOverlay />

      {/* Tall scroll driver — GSAP ScrollTrigger target */}
      <div ref={scrollDriverRef} className="relative z-10 h-[500vh]" />
    </>
  )
}
