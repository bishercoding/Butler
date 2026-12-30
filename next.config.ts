import type { NextConfig } from "next";

const database = process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  images: {
    // Butler photos come from Supabase storage.
    remotePatterns: database ? [new URL("/storage/v1/object/public/butler-photos/**", database)] : [],
  },
  experimental: {
    // Office staff can upload photos of up to 3 MB.
    serverActions: { bodySizeLimit: "4mb" },
  },
  cacheComponents: true,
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
