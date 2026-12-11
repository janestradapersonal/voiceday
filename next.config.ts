import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The widget picture reads Pip's images from disk.
  outputFileTracingIncludes: { "/api/widget/image": ["./public/widget/*.png"] },
  // Every screen in VoiceDay depends on the signed-in user's session, so we
  // render dynamically per request instead of using Cache Components.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
