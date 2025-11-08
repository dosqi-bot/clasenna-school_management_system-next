import type { NextConfig } from "next";

const nextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://localhost:1608/api/:path*", // backend
      },
    ];
  },
};
export default nextConfig;
