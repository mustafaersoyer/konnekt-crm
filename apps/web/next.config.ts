import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@relate/validators",
    "@relate/types",
    "@relate/config",
  ],
};

export default nextConfig;
