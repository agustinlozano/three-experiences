"use client"

import { useEffect, useState } from "react"
import { useSceneStore } from "@/store/scene-store"

export function LoadingScreen() {
  const isLoaded = useSceneStore((s) => s.isLoaded)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    if (isLoaded) {
      // Give the fade-out animation time to finish before unmounting
      const t = setTimeout(() => setVisible(false), 800)
      return () => clearTimeout(t)
    }
  }, [isLoaded])

  if (!visible) return null

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050508]"
      style={{
        transition: "opacity 0.8s ease",
        opacity: isLoaded ? 0 : 1,
        pointerEvents: isLoaded ? "none" : "all",
      }}
    >
      {/* Pulsing ring indicator */}
      <div className="relative flex h-16 w-16 items-center justify-center">
        <span
          className="absolute inline-flex h-full w-full rounded-full bg-blue-500/20"
          style={{ animation: "ping 1.4s cubic-bezier(0,0,0.2,1) infinite" }}
        />
        <span className="relative inline-flex h-6 w-6 rounded-full bg-blue-400/60" />
      </div>
      <p
        className="mt-6 font-mono text-xs tracking-[0.3em] text-white/30 uppercase"
        style={{ animation: "pulse 2s ease-in-out infinite" }}
      >
        Initialising
      </p>
    </div>
  )
}
