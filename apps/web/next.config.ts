import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    // !! WARN !!
    // Dangerously allow production builds to successfully complete even if
    // your project has type errors.
    // !! WARN !!
    ignoreBuildErrors: true,
  },

  //matcher: "/((?!_next/static|_next/image|favicon.ico|assets|images|cities|uploads|preferences|fonts).*)",
  // reactStrictMode:false,
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
      {
        protocol: "http",
        hostname: "localhost", // for local dev
        port: "3000", // if running Next.js on 3000
        pathname: "/uploads/**",
      },
      {
        protocol: "https",
        hostname: "flatsharekaro.in", // production domain
        pathname: "/uploads/**",
      },
    ],
  },
};

export default nextConfig;
