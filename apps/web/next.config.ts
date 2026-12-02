import path from "path";
import type { NextConfig } from "next";
import { parseGalleryMediaOrigin } from "./gallery-media-origin";
import { postHogConfig } from "./src/lib/posthog-config";

const galleryMediaUrl = parseGalleryMediaOrigin(
  process.env.GALLERY_MEDIA_BASE_URL,
);

const nextConfig: NextConfig = {
  output: "standalone",
  allowedDevOrigins: ["mac", "100.125.113.118"],
  outputFileTracingRoot: path.join(import.meta.dirname, "../../"),
  experimental: {
    optimizePackageImports: ["react-icons", "gsap", "@gsap/react", "lucide-react"],
  },
  async redirects() {
    return [
      {
        source: "/rgb",
        destination: "/tools/rgb-nickname",
        permanent: true,
      },
      {
        source: "/tools/rgb",
        destination: "/tools/rgb-nickname",
        permanent: true,
      },
      {
        source: "/tools/circle",
        destination: "/tools/circle-generator",
        permanent: true,
      },
      {
        source: "/tools/block-hunt",
        destination: "/games/block-hunt",
        permanent: true,
      },
    ];
  },
  async headers() {
    const scriptSrc =
      process.env.NODE_ENV === "development"
        ? "'self' 'unsafe-inline' 'unsafe-eval' https://web.maxmoon.sh"
        : "'self' 'unsafe-inline' https://web.maxmoon.sh";
    const connectSrc = ["'self'", "https://api.crabcraft.net", "https://web.maxmoon.sh"];
    if (postHogConfig) connectSrc.push(postHogConfig.host);
    const csp = `default-src 'self'; script-src ${scriptSrc}; img-src 'self' data: https://api.crabstudios.net https://cdn.discordapp.com ${galleryMediaUrl.origin} https://map.crabcraft.net https://mc-api.io; style-src 'self' 'unsafe-inline'; connect-src ${connectSrc.join(" ")}; font-src 'self'; frame-ancestors 'none'`;
    return [
      {
        source: "/:path*.webp",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Content-Security-Policy",
            value: csp,
          },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "api.crabstudios.net", pathname: "/v1/renders/**" },
      { protocol: "https", hostname: "map.crabcraft.net" },
      { protocol: "https", hostname: "cdn.discordapp.com" },
      {
        protocol: "https",
        hostname: galleryMediaUrl.hostname,
        port: galleryMediaUrl.port,
        pathname: "/gallery/**",
        search: "",
      },
      {
        protocol: "https",
        hostname: galleryMediaUrl.hostname,
        port: galleryMediaUrl.port,
        pathname: "/cdn-cgi/image/*/gallery/**",
        search: "",
      },
      {
        protocol: "https",
        hostname: "mc-api.io",
      },
    ],
    minimumCacheTTL: 2678400,
    formats: ["image/webp"],
    deviceSizes: [640, 828, 1080, 1920],
    imageSizes: [16, 32, 48, 64, 96],
    qualities: [75],
  },
};

export default nextConfig;
