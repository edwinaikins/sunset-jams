/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // All images are static local assets in /public — the built-in Image
  // Optimization API route isn't needed, so it's disabled outright rather
  // than relying on a currently-unpatched-in-14.x advisory affecting it.
  images: {
    unoptimized: true,
  },
  // Vol. 1 recap media never changes in place (new files get new names), so let
  // browsers and Vercel's CDN keep it for a year. HLS files get their proper types.
  async headers() {
    const immutable = { key: "Cache-Control", value: "public, max-age=31536000, immutable" };
    return [
      { source: "/vol1/:path*", headers: [immutable] },
      { source: "/vol1/videos/:path*.m3u8", headers: [immutable, { key: "Content-Type", value: "application/vnd.apple.mpegurl" }] },
      { source: "/vol1/videos/:path*.ts", headers: [immutable, { key: "Content-Type", value: "video/mp2t" }] },
    ];
  },
};

module.exports = nextConfig;
