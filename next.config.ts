import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  images: { formats: ["image/avif", "image/webp"] },
  async rewrites() {
    return [{ source: "/assets/Sameer_Pandey_Resume.pdf", destination: "/resume.pdf" }];
  },
};

export default nextConfig;
