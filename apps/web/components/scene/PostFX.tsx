"use client"

import {
  EffectComposer,
  Bloom,
  Vignette,
  ChromaticAberration,
  Noise,
} from "@react-three/postprocessing"
import { BlendFunction, KernelSize } from "postprocessing"
import { Vector2 } from "three"
import { useSceneStore } from "@/store/scene-store"

export function PostFX() {
  const qualityTier = useSceneStore((s) => s.qualityTier)
  const reducedMotion = useSceneStore((s) => s.reducedMotion)

  // On reduced motion or low tier: only vignette
  if (reducedMotion || qualityTier === "low") {
    return (
      <EffectComposer>
        <Vignette eskil={false} offset={0.3} darkness={0.7} />
      </EffectComposer>
    )
  }

  const isHigh = qualityTier === "high"

  if (isHigh) {
    return (
      <EffectComposer multisampling={4}>
        <Bloom
          intensity={0.6}
          luminanceThreshold={0.7}
          luminanceSmoothing={0.4}
          kernelSize={KernelSize.MEDIUM}
          mipmapBlur
        />
        <Vignette eskil={false} offset={0.28} darkness={0.75} />
        <Noise opacity={0.04} blendFunction={BlendFunction.ADD} />
        <ChromaticAberration
          offset={new Vector2(0.0008, 0.0008)}
          radialModulation={false}
          modulationOffset={0}
        />
      </EffectComposer>
    )
  }

  // medium
  return (
    <EffectComposer multisampling={0}>
      <Bloom
        intensity={0.35}
        luminanceThreshold={0.7}
        luminanceSmoothing={0.4}
        kernelSize={KernelSize.SMALL}
        mipmapBlur={false}
      />
      <Vignette eskil={false} offset={0.28} darkness={0.75} />
      <Noise opacity={0.02} blendFunction={BlendFunction.ADD} />
    </EffectComposer>
  )
}
