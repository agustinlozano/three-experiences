import type { ExperienceSection } from "./experience-types"

/**
 * Single source of truth for the 5-act narrative experience.
 * Every system (camera, lights, hero, overlay) reads from here.
 */
export const SECTIONS: ExperienceSection[] = [
  // ── 0 · ORIGIN ────────────────────────────────────────────────────────
  {
    index: 0,
    phase: "origin",
    heading: "Origin",
    subheading: "Everything begins as potential.",
    copy: "A single point. An infinite possibility space. The universe before its first breath.",
    camera: {
      position: [0, 0, 9],
      lookAt: [0, 0, 0],
      fov: 58,
      roll: 0,
    },
    lights: {
      ambientColor: "#0a0a14",
      ambientIntensity: 0.3,
      primaryColor: "#2233ff",
      primaryIntensity: 1.0,
      primaryPosition: [4, 6, 4],
      accentColor: "#110033",
      accentIntensity: 0.4,
      accentPosition: [-6, -4, -4],
      fogColor: "#050508",
      fogNear: 10,
      fogFar: 22,
    },
    hero: {
      shape: "sphere",
      particleCountMultiplier: 1.0,
      radius: 2.2,
      colorA: "#2244cc",
      colorB: "#8899ff",
      particleSize: 0.012,
      speed: 0.15,
    },
  },

  // ── 1 · EMERGENCE ─────────────────────────────────────────────────────
  {
    index: 1,
    phase: "emergence",
    heading: "Emergence",
    subheading: "Chaos converging into form.",
    copy: "Patterns arise from noise. Order crystallises from randomness. Something is becoming.",
    camera: {
      position: [3, 1.2, 7],
      lookAt: [0, 0, 0],
      fov: 62,
      roll: 0.04,
    },
    lights: {
      ambientColor: "#060d18",
      ambientIntensity: 0.4,
      primaryColor: "#0055ff",
      primaryIntensity: 1.4,
      primaryPosition: [5, 4, 2],
      accentColor: "#001144",
      accentIntensity: 0.6,
      accentPosition: [-4, -5, -3],
      fogColor: "#040810",
      fogNear: 8,
      fogFar: 20,
    },
    hero: {
      shape: "ring",
      particleCountMultiplier: 1.2,
      radius: 2.8,
      colorA: "#0066ff",
      colorB: "#44aaff",
      particleSize: 0.014,
      speed: 0.25,
    },
  },

  // ── 2 · STRUCTURE ─────────────────────────────────────────────────────
  {
    index: 2,
    phase: "structure",
    heading: "Structure",
    subheading: "The lattice of reality.",
    copy: "Architecture emerges. Relationships solidify. The invisible framework becomes visible.",
    camera: {
      position: [-2.5, 0.5, 6],
      lookAt: [0, 0, 0],
      fov: 65,
      roll: -0.05,
    },
    lights: {
      ambientColor: "#080f18",
      ambientIntensity: 0.5,
      primaryColor: "#0088ee",
      primaryIntensity: 1.6,
      primaryPosition: [-4, 5, 3],
      accentColor: "#002244",
      accentIntensity: 0.8,
      accentPosition: [5, -3, -5],
      fogColor: "#030a12",
      fogNear: 7,
      fogFar: 18,
    },
    hero: {
      shape: "lattice",
      particleCountMultiplier: 1.5,
      radius: 2.6,
      colorA: "#0099dd",
      colorB: "#66ddff",
      particleSize: 0.011,
      speed: 0.18,
    },
  },

  // ── 3 · INSIGHT ───────────────────────────────────────────────────────
  {
    index: 3,
    phase: "insight",
    heading: "Insight",
    subheading: "The moment of clarity.",
    copy: "Data becomes understanding. Noise resolves into signal. You see what was always there.",
    camera: {
      position: [0, -1.2, 7.5],
      lookAt: [0, 0.3, 0],
      fov: 56,
      roll: 0.03,
    },
    lights: {
      ambientColor: "#0a0e18",
      ambientIntensity: 0.6,
      primaryColor: "#00aaff",
      primaryIntensity: 2.0,
      primaryPosition: [0, 6, 2],
      accentColor: "#003366",
      accentIntensity: 1.0,
      accentPosition: [0, -6, -2],
      fogColor: "#040812",
      fogNear: 9,
      fogFar: 20,
    },
    hero: {
      shape: "orbit",
      particleCountMultiplier: 0.9,
      radius: 2.4,
      colorA: "#00bbff",
      colorB: "#ffffff",
      particleSize: 0.016,
      speed: 0.3,
    },
  },

  // ── 4 · CONNECT ───────────────────────────────────────────────────────
  {
    index: 4,
    phase: "connect",
    heading: "Connect",
    subheading: "Reach beyond the boundary.",
    copy: "The experience doesn't end here. This is where something new begins.",
    camera: {
      position: [0, 0, 5],
      lookAt: [0, 0, 0],
      fov: 52,
      roll: 0,
    },
    lights: {
      ambientColor: "#0c1020",
      ambientIntensity: 0.7,
      primaryColor: "#44ccff",
      primaryIntensity: 2.4,
      primaryPosition: [0, 4, 4],
      accentColor: "#0044aa",
      accentIntensity: 1.2,
      accentPosition: [0, -4, -4],
      fogColor: "#050810",
      fogNear: 6,
      fogFar: 16,
    },
    hero: {
      shape: "burst",
      particleCountMultiplier: 1.3,
      radius: 3.0,
      colorA: "#44eeff",
      colorB: "#aaffff",
      particleSize: 0.015,
      speed: 0.4,
    },
  },
]

export const SECTION_COUNT = SECTIONS.length
