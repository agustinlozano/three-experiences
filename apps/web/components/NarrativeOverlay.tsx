"use client"

import { useEffect, useRef } from "react"
import { gsap } from "gsap"
import { useSceneStore } from "@/store/scene-store"
import { SECTIONS } from "@/lib/experience-manifest"

interface SectionSlideProps {
  index: number
}

function SectionSlide({ index }: SectionSlideProps) {
  const ref = useRef<HTMLDivElement>(null)
  const sectionIndex = useSceneStore((s) => s.sectionIndex)
  const sectionProgress = useSceneStore((s) => s.sectionProgress)
  const reducedMotion = useSceneStore((s) => s.reducedMotion)
  const section = SECTIONS[index]!

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const isActive = sectionIndex === index
    const isExiting = sectionIndex === index && sectionProgress > 0.75
    const isEntering = sectionIndex === index && sectionProgress < 0.25
    const isNext = sectionIndex + 1 === index

    if (reducedMotion) {
      gsap.to(el, { opacity: isActive ? 1 : 0, duration: 0.4 })
      return
    }

    if (isActive && !isExiting) {
      gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: isEntering ? 0.5 : 0,
        ease: "power2.out",
      })
    } else if (isExiting) {
      gsap.to(el, { opacity: 0, y: -16, duration: 0.35, ease: "power2.in" })
    } else if (isNext) {
      gsap.set(el, { opacity: 0, y: 20 })
    } else {
      gsap.set(el, { opacity: 0, y: 20 })
    }
  }, [sectionIndex, sectionProgress, index, reducedMotion])

  return (
    <div
      ref={ref}
      className="absolute inset-0 flex flex-col justify-end pr-10 pb-14 pl-10 opacity-0"
      style={{ willChange: "opacity, transform" }}
    >
      {/* Phase number */}
      <span className="mb-3 font-mono text-[10px] tracking-[0.35em] text-white/30 uppercase">
        {String(index + 1).padStart(2, "0")} — {section.phase}
      </span>

      {/* Heading */}
      <h1
        className="mb-2 text-white"
        style={{
          fontFamily: "var(--font-sans)",
          fontSize: "clamp(2.2rem, 5vw, 4rem)",
          fontWeight: 700,
          lineHeight: 1.05,
          letterSpacing: "-0.02em",
        }}
      >
        {section.heading}
      </h1>

      {/* Subheading */}
      <p
        className="mb-4 text-white/60"
        style={{
          fontFamily: "var(--font-sans)",
          fontSize: "clamp(0.9rem, 1.6vw, 1.15rem)",
          fontWeight: 300,
          maxWidth: "36ch",
          lineHeight: 1.5,
        }}
      >
        {section.subheading}
      </p>

      {/* Body copy */}
      <p
        className="text-white/35"
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "clamp(0.72rem, 1vw, 0.82rem)",
          maxWidth: "42ch",
          lineHeight: 1.7,
          letterSpacing: "0.01em",
        }}
      >
        {section.copy}
      </p>

      {/* CTA — only in connect phase */}
      {section.phase === "connect" && (
        <div className="mt-8">
          <button
            className="group relative overflow-hidden rounded-none border border-white/20 px-7 py-3 font-mono text-xs tracking-[0.25em] text-white/80 uppercase transition-all duration-300 hover:border-white/50 hover:text-white"
            style={{ background: "rgba(255,255,255,0.03)" }}
          >
            <span className="relative z-10">Begin — Reach Out</span>
            <span
              className="absolute inset-0 -translate-x-full bg-white/5 transition-transform duration-300 group-hover:translate-x-0"
              aria-hidden
            />
          </button>
        </div>
      )}
    </div>
  )
}

// ── Progress bar ────────────────────────────────────────────────────────────

function ProgressBar() {
  const timelineProgress = useSceneStore((s) => s.timelineProgress)
  return (
    <div className="absolute top-1/2 right-8 flex -translate-y-1/2 flex-col items-center gap-2">
      {SECTIONS.map((s, i) => {
        const sectionStart = i / SECTIONS.length
        const sectionEnd = (i + 1) / SECTIONS.length
        const fill = Math.max(
          0,
          Math.min(
            1,
            (timelineProgress - sectionStart) / (sectionEnd - sectionStart)
          )
        )
        return (
          <div
            key={s.phase}
            className="relative h-8 w-px overflow-hidden bg-white/10"
          >
            <div
              className="absolute bottom-0 left-0 w-full bg-white/40 transition-all duration-100"
              style={{ height: `${fill * 100}%` }}
            />
          </div>
        )
      })}
    </div>
  )
}

// ── Root export ─────────────────────────────────────────────────────────────

export function NarrativeOverlay() {
  const isLoaded = useSceneStore((s) => s.isLoaded)

  return (
    <div
      className="pointer-events-none fixed inset-0 z-20"
      style={{ opacity: isLoaded ? 1 : 0, transition: "opacity 1s ease 0.3s" }}
    >
      {/* Section slides — all stacked, each handles its own visibility */}
      <div className="relative h-full w-full">
        {SECTIONS.map((s) => (
          <SectionSlide key={s.phase} index={s.index} />
        ))}
      </div>

      {/* Vertical progress indicator */}
      <ProgressBar />

      {/* Scroll hint — visible only at top */}
      <ScrollHint />
    </div>
  )
}

function ScrollHint() {
  const timelineProgress = useSceneStore((s) => s.timelineProgress)
  const show = timelineProgress < 0.04

  return (
    <div
      className="absolute bottom-10 left-1/2 -translate-x-1/2 transition-opacity duration-500"
      style={{ opacity: show ? 0.4 : 0, pointerEvents: "none" }}
    >
      <div className="flex flex-col items-center gap-2">
        <div
          className="h-8 w-px bg-white/40"
          style={{ animation: show ? "pulse 2s ease-in-out infinite" : "none" }}
        />
        <span className="font-mono text-[9px] tracking-[0.4em] text-white/40 uppercase">
          Scroll
        </span>
      </div>
    </div>
  )
}
