import type { NextConfig } from "next";

const config: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  experimental: {
    globalNotFound: true,
    // Avoid child-process loopback TCP sockets blocked in sandboxed hosts like Hostinger builds.
    turbopackPluginRuntimeStrategy: "workerThreads",
  },
  serverExternalPackages: ["@node-rs/argon2", "sharp"],
  outputFileTracingIncludes: { "/*": ["./seed/images/**/*"] },
  outputFileTracingExcludes: { "/*": ["./data/**", "./assets/**"], "next-server": ["./data/**", "./assets/**"] },
};
export default config;
