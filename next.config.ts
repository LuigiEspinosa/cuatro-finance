import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // AD-4: every response under /api/auth carries Cache-Control: no-store.
  async headers() {
    return [{ source: "/api/auth/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] }];
  },
};

export default nextConfig;
