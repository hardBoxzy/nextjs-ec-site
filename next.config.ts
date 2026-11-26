import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // S3に保存した商品画像をnext/imageで表示できるようにする
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.amazonaws.com",
        pathname: "/uploads/**",
      },
    ],
  },
};

export default nextConfig;
