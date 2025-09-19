import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable standalone output for Docker
  output: 'standalone',
  
  // Optional: Configure other options as needed
  experimental: {
    // Enable if you need server actions
    // serverActions: true,
  },
};

export default nextConfig;
