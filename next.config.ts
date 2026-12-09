import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Static export → plain HTML/CSS/JS in ./out, hosted free on GitHub Pages.
  output: "export",
  // GitHub Pages has no image-optimisation server; me.jpg is already pre-compressed.
  images: { unoptimized: true },
  experimental: {
    // only bundle the drei/three modules actually imported (drei re-exports hundreds)
    optimizePackageImports: ["@react-three/drei", "three"],
  },
};

export default nextConfig;
