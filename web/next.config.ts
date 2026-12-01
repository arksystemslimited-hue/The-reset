import type { NextConfig } from "next";

/**
 * Until every part of the old site is rebuilt here, anything this app does not
 * serve itself (the /api functions, /admin, Insights, Conversations, FAQ...)
 * is passed through to the existing site, which keeps running as its own
 * Vercel project. Set LEGACY_ORIGIN to that project's address, e.g.
 * https://startwiser.vercel.app (no trailing slash).
 */
const legacy = process.env.LEGACY_ORIGIN?.replace(/\/$/, "");

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/companion/:path*", destination: "https://edenflow-ten.vercel.app", permanent: false },
      { source: "/companion", destination: "https://edenflow-ten.vercel.app", permanent: false },
      { source: "/institutional", destination: "/organisations", permanent: true },
      { source: "/register", destination: "/join", permanent: true },
    ];
  },
  async rewrites() {
    if (!legacy) return [];
    return {
      beforeFiles: [],
      afterFiles: [],
      fallback: [{ source: "/:path*", destination: `${legacy}/:path*` }],
    };
  },
};

export default nextConfig;
