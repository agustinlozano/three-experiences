"use client"

import dynamic from "next/dynamic"
import { useRef } from "react"
import { useScroll } from "@/hooks/use-scroll"
import { useMouse } from "@/hooks/use-mouse"

const Experience = dynamic(
  () => import("@/components/scene/Experience").then((m) => m.Experience),
  { ssr: false },
)

export function SceneLayout() {
  const scrollDriverRef = useRef<HTMLDivElement>(null)

  // Wire up GSAP ScrollTrigger → Zustand store
  useScroll(scrollDriverRef)
  // Wire up mouse → Zustand store
  useMouse()

  return (
    <>
      {/* Fixed 3D canvas — renders behind everything */}
      <Experience />

      {/* Tall div that drives the scroll — triggers GSAP ScrollTrigger */}
      <div ref={scrollDriverRef} className="relative z-10 h-[500vh]">
        {/* Section labels for dev orientation — remove later */}
        {["DATA FLOW", "EMERGENCE", "STRUCTURE", "INSIGHT", "CONNECT"].map((label, i) => (
          <div
            key={label}
            className="sticky top-0 flex h-screen items-end justify-start p-12 opacity-0"
            style={{ top: `${i * 100}vh` }}
          >
            <span className="font-mono text-xs tracking-[0.3em] text-white/20 uppercase">
              {String(i + 1).padStart(2, "0")} — {label}
            </span>
          </div>
        ))}
      </div>
    </>
  )
}
