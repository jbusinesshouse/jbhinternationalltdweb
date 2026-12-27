import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Product files for Meta Commerce Manager; the API builds them.
  async rewrites() {
    return [
      {
        source: "/product-feed-all.csv",
        destination: "https://api.jbhinternationallimited.com/api/v1/feed/catalog-all.csv",
      },
      {
        source: "/product-feed.csv",
        destination: "https://api.jbhinternationallimited.com/api/v1/feed/catalog.csv",
      },
    ];
  },
  images: {
    // Serve images straight from Supabase Storage instead of Vercel Image
    // Optimization: the plan's optimization quota ran out (402
    // OPTIMIZED_IMAGE_REQUEST_PAYMENT_REQUIRED) and broke product images.
    // Uploads are already resized/compressed on the device before upload.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "mmiekjaubkfwxzcbowfl.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
