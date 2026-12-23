import type { NextConfig } from "next";

const config: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  experimental: { globalNotFound: true },
  serverExternalPackages: ["@node-rs/argon2", "sharp"],
  outputFileTracingIncludes: { "/*": ["./seed/images/**/*"] },
  outputFileTracingExcludes: { "/*": ["./data/**", "./assets/**"], "next-server": ["./data/**", "./assets/**"] },
};
export default config;
