/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // Serve service worker with correct headers
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control",              value: "public, max-age=0, must-revalidate" },
          { key: "Service-Worker-Allowed",     value: "/" },
          { key: "Content-Type",               value: "application/javascript; charset=utf-8" },
        ],
      },
      {
        source: "/manifest.json",
        headers: [
          { key: "Content-Type", value: "application/manifest+json" },
          { key: "Cache-Control", value: "public, max-age=3600" },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
