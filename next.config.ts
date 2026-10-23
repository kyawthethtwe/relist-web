import type { NextConfig } from "next";

// The backend's origin (e.g. http://localhost:4000). The browser never calls it
// directly: requests go to /api on this app and are rewritten to it below.
const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
const backendRemotePattern =
  backendUrl && (backendUrl.startsWith("http://") || backendUrl.startsWith("https://"))
    ? (() => {
        const url = new URL(backendUrl);
        return {
          protocol: url.protocol.replace(":", "") as "http" | "https",
          hostname: url.hostname,
          port: url.port || undefined,
          pathname: "/**",
        };
      })()
    : null;

const nextConfig: NextConfig = {
  // Serving the API under this app's own origin makes the auth cookies
  // first-party. When the browser talked to the API host directly they were
  // third-party: Safari blocked them, the /admin gate in proxy.ts could not
  // read them, and they had to be SameSite=None, which left the API open to
  // cross-site form posts.
  async rewrites() {
    if (!backendUrl) return [];
    return [{ source: "/api/:path*", destination: `${backendUrl.replace(/\/$/, "")}/:path*` }];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "fakestoreapi.com",
        pathname: "/img/**",
      },
      {
        protocol: "https",
        hostname: "i.imgur.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
        pathname: "/**",
      },
      ...(backendRemotePattern ? [backendRemotePattern] : []),
    ],
  },
};

export default nextConfig;
