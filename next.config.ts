import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // Evita o aviso de "workspace root" quando existe um package-lock.json
  // noutro nível (ex.: na pasta de utilizador).
  outputFileTracingRoot: path.join(__dirname),

  images: {
    remotePatterns: [],
  },

  // Cabeçalhos de segurança globais
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
