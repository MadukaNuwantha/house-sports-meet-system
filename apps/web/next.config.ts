import type { NextConfig } from "next";

// One .env at the project root feeds both the API and the web app.
try {
  process.loadEnvFile(new URL("../../.env", import.meta.url));
} catch {
  // No .env: demo mode with default settings.
}

const API_URL = process.env.API_URL ?? "http://localhost:3002";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  transpilePackages: ["@hss/shared"],
  // Public settings are fixed at build time (restart `pnpm dev` after changing .env).
  env: {
    NEXT_PUBLIC_DEMO: process.env.NEXT_PUBLIC_DEMO ?? "1",
    NEXT_PUBLIC_DEV_LOGIN: process.env.NEXT_PUBLIC_DEV_LOGIN ?? "0",
    NEXT_PUBLIC_GOOGLE_CLIENT_ID: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "",
  },
  // The browser only ever talks to this site; /api/* is forwarded to the API. Safari blocks
  // cookies from a second site, so this is what makes sign-in work there.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_URL}/api/v1/:path*` }];
  },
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
