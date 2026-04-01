"use client"

import { create } from "zustand"

interface MousePosition {
  x: number
  y: number
}

interface SceneStore {
  // State
  scrollProgress: number
  activeSection: number
  mousePosition: MousePosition
  isReady: boolean

  // Actions
  setScrollProgress: (progress: number) => void
  setActiveSection: (section: number) => void
  setMousePosition: (x: number, y: number) => void
  setReady: (ready: boolean) => void
}

export const useSceneStore = create<SceneStore>((set) => ({
  scrollProgress: 0,
  activeSection: 0,
  mousePosition: { x: 0, y: 0 },
  isReady: false,

  setScrollProgress: (progress) => set({ scrollProgress: progress }),
  setActiveSection: (section) => set({ activeSection: section }),
  setMousePosition: (x, y) => set({ mousePosition: { x, y } }),
  setReady: (ready) => set({ isReady: ready }),
}))
