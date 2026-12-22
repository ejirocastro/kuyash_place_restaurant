import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Loaded by Node at run time rather than bundled. The in-memory server is used only in local
  // development, when MONGODB_URI isn't set.
  serverExternalPackages: ["mongodb", "mongodb-memory-server"],
};

export default nextConfig;
