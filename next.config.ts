import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Las imágenes de referencia vienen de fuentes externas (Wikimedia, sitios oficiales).
    // Se usan con <img> normal para no restringir dominios; ver PlaceCard.
    unoptimized: true,
  },
};

export default nextConfig;
