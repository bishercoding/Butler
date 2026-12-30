import type { NextConfig } from "next";

const database = process.env.NEXT_PUBLIC_SUPABASE_URL;

const databaseOrigin = database ? new URL(database).origin : "";
const isDevelopment = process.env.NODE_ENV === "development";

// Browser protection. Even if someone managed to run a script in a page, it
// could only send data to Butler and its own database.
const contentSecurityPolicy = [
  "default-src 'self'",
  // Next.js needs small inline scripts. Development also needs eval.
  `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${databaseOrigin}`,
  "font-src 'self'",
  `connect-src 'self' ${databaseOrigin}${isDevelopment ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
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
