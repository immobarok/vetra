import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["vetra-toast"],
  output: process.env.VERCEL ? "export" : undefined,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
