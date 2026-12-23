import type { NextConfig } from "next";

const config: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  experimental: { globalNotFound: true },
  serverExternalPackages: ["@node-rs/argon2", "sharp"],
  outputFileTracingExcludes: { "*": ["./data/**"] },
};
export default config;
