import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * Cache Components is deliberately off.
   *
   * It optimises server-rendered data fetching, but Blood Link loads
   * everything client-side through shared/api/client.ts against an external
   * Node backend using a bearer token. Nothing under /dashboard can be cached
   * or prerendered, so enabling it only produced an
   * "instant-unrendered-segment" error on every dashboard navigation while
   * buying no performance. The landing page still prerenders statically.
   *
   * Turn this back on if data fetching ever moves to server components.
   */
  cacheComponents: false,
  // Hidden so the dev badge does not appear in report screenshots.
  devIndicators: false,
  // partialPrefetching requires cacheComponents, so it goes with it.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
