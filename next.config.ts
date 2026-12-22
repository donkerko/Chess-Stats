import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";

const nextConfig: NextConfig = {
  // Lets the dev server work when opened through this machine's network address,
  // e.g. from a phone. Without it Next.js blocks its scripts and dropdowns do nothing.
  allowedDevOrigins: Object.values(networkInterfaces())
    .flatMap((addresses) => addresses ?? [])
    .filter((address) => address.family === "IPv4" && !address.internal)
    .map((address) => address.address),
};

export default nextConfig;
