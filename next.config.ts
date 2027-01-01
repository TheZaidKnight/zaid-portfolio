import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 90 is for the Sanctum preview, which looks soft at the default 75.
  images: { qualities: [75, 90] },
};

export default nextConfig;
