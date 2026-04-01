/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep Turbopack root implicit here.
  // Setting turbopack.root to "../../" made module resolution start from a broader parent context,
  // which caused @workspace/ui package exports (including globals.css) to fail resolving in this monorepo setup.
  transpilePackages: ["@workspace/ui"],
}

export default nextConfig
