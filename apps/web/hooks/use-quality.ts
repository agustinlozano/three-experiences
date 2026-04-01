"use client"

import { useEffect } from "react"
import { useSceneStore } from "@/store/scene-store"
import type { QualityTier } from "@/lib/experience-types"

/**
 * Heuristic GPU/device quality detection.
 * Sets qualityTier and reducedMotion in the global store once on mount.
 *
 * Tier logic (conservative):
 *  high   — desktop, 8+ logical cores, devicePixelRatio ≥ 1.5
 *  medium — desktop-ish or mid-range mobile
 *  low    — anything else (4 cores or fewer, or explicit memory hint)
 */
function detectQualityTier(): QualityTier {
  if (typeof window === "undefined") return "high"

  const cores = navigator.hardwareConcurrency ?? 4
  const dpr = window.devicePixelRatio ?? 1
  const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)

  // navigator.deviceMemory is non-standard but widely available
  const memory = (navigator as { deviceMemory?: number }).deviceMemory ?? 8

  if (isMobile || cores <= 4 || memory <= 2) return "low"
  if (cores <= 6 || dpr < 1.5 || memory <= 4) return "medium"
  return "high"
}

export function useQuality() {
  const setQualityTier = useSceneStore((s) => s.setQualityTier)

  useEffect(() => {
    const tier = detectQualityTier()
    setQualityTier(tier)

    // Also keep reducedMotion in sync if the preference changes at runtime
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const handler = () => useSceneStore.setState({ reducedMotion: mq.matches })
    mq.addEventListener("change", handler)
    return () => mq.removeEventListener("change", handler)
  }, [setQualityTier])
}
