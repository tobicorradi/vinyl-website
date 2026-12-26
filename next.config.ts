import type { NextConfig } from "next";
const config: NextConfig = {
  devIndicators: false,
  outputFileTracingExcludes: {
    "/*": ["./Vinilos.json", "./*.zip", "./private/**"],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};
export default config;
