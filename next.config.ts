import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Version of this deployment, baked into both the app and the server: the app compares them to reload itself
  // when a newer version is online (see /api/version and checkVersion in components/app/logic.js).
  env: { NEXT_PUBLIC_BUILD_ID: process.env.VERCEL_GIT_COMMIT_SHA || process.env.VERCEL_DEPLOYMENT_ID || "dev" },
};

export default nextConfig;
