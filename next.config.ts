import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Keep links to the old WordPress pages working.
  async redirects() {
    return [
      { source: "/upcoming-events", destination: "/events", permanent: true },
      { source: "/artist-signup", destination: "/contribute/artist", permanent: true },
      { source: "/vendor-signup", destination: "/contribute/vendor", permanent: true },
      { source: "/volunteer-signup", destination: "/contribute/volunteer", permanent: true },
    ];
  },
};

export default nextConfig;
