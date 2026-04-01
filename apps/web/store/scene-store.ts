"use client"

import { create } from "zustand"
import type { QualityTier } from "@/lib/experience-types"

interface MousePosition {
  x: number
  y: number
}

interface SceneStore {
  // ── Scroll / timeline ──────────────────────────────────────────────
  /** 0–1 global scroll progress across all sections */
  scrollProgress: number
  /** 0–1 identical to scrollProgress, alias used by new systems */
  timelineProgress: number
  /** Active section index 0–4 */
  activeSection: number
  /** Alias preferred by new systems */
  sectionIndex: number
  /** 0–1 progress within the current section */
  sectionProgress: number

  // ── Input ──────────────────────────────────────────────────────────
  mousePosition: MousePosition

  // ── App state ──────────────────────────────────────────────────────
  isReady: boolean
  isLoaded: boolean
  qualityTier: QualityTier
  reducedMotion: boolean

  // ── Actions ────────────────────────────────────────────────────────
  setScrollProgress: (progress: number) => void
  setActiveSection: (section: number) => void
  setMousePosition: (x: number, y: number) => void
  setReady: (ready: boolean) => void
  setLoaded: (loaded: boolean) => void
  setQualityTier: (tier: QualityTier) => void
}

function detectReducedMotion(): boolean {
  if (typeof window === "undefined") return false
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

export const useSceneStore = create<SceneStore>((set) => ({
  scrollProgress: 0,
  timelineProgress: 0,
  activeSection: 0,
  sectionIndex: 0,
  sectionProgress: 0,
  mousePosition: { x: 0, y: 0 },
  isReady: false,
  isLoaded: false,
  qualityTier: "high",
  reducedMotion: detectReducedMotion(),

  setScrollProgress: (progress) =>
    set({ scrollProgress: progress, timelineProgress: progress }),

  setActiveSection: (section) =>
    set({ activeSection: section, sectionIndex: section }),

  setMousePosition: (x, y) => set({ mousePosition: { x, y } }),

  setReady: (ready) => set({ isReady: ready }),

  setLoaded: (loaded) => set({ isLoaded: loaded }),

  setQualityTier: (tier) => set({ qualityTier: tier }),
}))
