import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // The public website is plain static files in public/; serve its homepage at /
  async rewrites() {
    return [
      { source: "/", destination: "/index.html" },
      { source: "/design", destination: "/design.html" },
    ];
  },
  // The Design page used to live at /photostrip; keep old shared links working
  async redirects() {
    return [
      { source: "/photostrip", destination: "/design", permanent: true },
      { source: "/photostrip.html", destination: "/design", permanent: true },
    ];
  },
  partialPrefetching: true,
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
