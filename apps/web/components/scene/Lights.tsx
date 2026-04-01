"use client"

export function Lights() {
  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 5, 5]} intensity={1.2} castShadow />
      <pointLight position={[-5, -3, -5]} intensity={0.6} color="#4488ff" />
    </>
  )
}
