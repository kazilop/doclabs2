import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /** Нативные зависимости Playwright и AWS SDK не бандлить в Server Actions. */
  serverExternalPackages: ["playwright", "@aws-sdk/client-s3"],
};

export default nextConfig;
