import type { NextConfig } from "next";

/** Sent with every response. */
const securityHeaders = [
  // Don't let other sites show these pages in a frame (clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  cacheComponents: false,
  partialPrefetching: false,
  poweredByHeader: false,
  serverExternalPackages: ["postgres"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // No remote images are used. Add specific hosts here if that changes;
  // never "**", which lets anyone use this site to resize their images.
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // The DSA sheet used to have its own pages; it now lives inside the DSA
  // course (see src/lib/sheet-paths.ts). Not permanent, so the course's
  // address can still change later.
  async redirects() {
    return [
      {
        source: "/dsa-sheet/:path*",
        destination: "/courses/data-structures-and-algorithms/:path*",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
