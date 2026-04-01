/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@workspace/ui", "three"],
  turbopack: {
    root: "../../",
  },
}

export default nextConfig
