import type { NextConfig } from "next";
const nextConfig: NextConfig = { output: "standalone", poweredByHeader: false, reactStrictMode: true, serverExternalPackages: ["@prisma/adapter-pg", "pg"] };
export default nextConfig;
