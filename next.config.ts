import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // AVIF where the browser takes it (about half the bytes of WebP for these photos), WebP otherwise.
    formats: ["image/avif", "image/webp"],
    // Nothing here is drawn wider than 584px, so 1200px covers it on a 2x screen; no source is wider than 1632px
    // anyway. Fewer, smaller choices keep every srcset short.
    deviceSizes: [640, 750, 828, 1080, 1200],
    // A picture that changes gets a new file name (see the README), so a resized copy never goes stale.
    minimumCacheTTL: 2678400, // 31 days
  },
  experimental: {
    // English and Japanese pages have separate root layouts, so unmatched URLs need their own 404 page.
    globalNotFound: true,
    // The CSS goes in the page's <head>, so the first paint need not wait for a second request: on a slow phone
    // connection it comes about 0.4s sooner. Next also keeps a copy in the page data, for moving between pages.
    inlineCss: true,
  },
};

export default nextConfig;
