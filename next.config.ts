import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  output: "export",
  basePath: isProd ? "/joe-team-taskboard" : "",
  assetPrefix: isProd ? "/joe-team-taskboard/" : "",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
