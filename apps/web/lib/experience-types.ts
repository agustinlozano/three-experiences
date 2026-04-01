// ─── Closed union types ────────────────────────────────────────────────────

export type ScenePhase =
  | "origin"
  | "emergence"
  | "structure"
  | "insight"
  | "connect"

export type QualityTier = "high" | "medium" | "low"

// ─── Presets ───────────────────────────────────────────────────────────────

export interface CameraPreset {
  position: [number, number, number]
  lookAt: [number, number, number]
  fov: number
  /** subtle z-axis roll in radians */
  roll: number
}

export interface LightPreset {
  ambientColor: string
  ambientIntensity: number
  primaryColor: string
  primaryIntensity: number
  primaryPosition: [number, number, number]
  accentColor: string
  accentIntensity: number
  accentPosition: [number, number, number]
  fogColor: string
  fogNear: number
  fogFar: number
}

export interface HeroPreset {
  /**
   * Shape of the particle distribution.
   * "sphere" | "ring" | "lattice" | "orbit" | "burst"
   */
  shape: "sphere" | "ring" | "lattice" | "orbit" | "burst"
  particleCountMultiplier: number
  radius: number
  colorA: string
  colorB: string
  particleSize: number
  /** base drift speed */
  speed: number
}

// ─── Section manifest ──────────────────────────────────────────────────────

export interface ExperienceSection {
  index: number
  phase: ScenePhase
  heading: string
  subheading: string
  copy: string
  camera: CameraPreset
  lights: LightPreset
  hero: HeroPreset
}

// ─── Color helper (hex → THREE.Color tuple) ────────────────────────────────

/** Used at runtime to convert manifest hex values to THREE-compatible tuples. */
export type ColorTuple = [number, number, number]
