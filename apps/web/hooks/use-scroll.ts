"use client"

import { useEffect, useRef } from "react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useSceneStore } from "@/store/scene-store"

gsap.registerPlugin(ScrollTrigger)

// Total number of sections (matches scroll driver sections)
const TOTAL_SECTIONS = 5

export function useScroll(
  scrollDriverRef: React.RefObject<HTMLDivElement | null>
) {
  const setScrollProgress = useSceneStore((s) => s.setScrollProgress)
  const setActiveSection = useSceneStore((s) => s.setActiveSection)
  const stRef = useRef<ScrollTrigger | null>(null)

  useEffect(() => {
    const el = scrollDriverRef.current
    if (!el) return

    stRef.current = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        const progress = self.progress
        const sectionFloat = progress * TOTAL_SECTIONS
        const sectionIndex = Math.min(
          Math.floor(sectionFloat),
          TOTAL_SECTIONS - 1
        )
        const sectionProgress = sectionFloat - Math.floor(sectionFloat)
        setScrollProgress(progress)
        setActiveSection(sectionIndex)
        useSceneStore.setState({ sectionProgress })
      },
    })

    return () => {
      stRef.current?.kill()
    }
  }, [scrollDriverRef, setScrollProgress, setActiveSection])
}
