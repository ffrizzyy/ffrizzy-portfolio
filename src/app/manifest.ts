import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Muhammad Farrel Al-Wafi Frizzy",
    short_name: "ffrizzy",
    description:
      "Portfolio of Muhammad Farrel Al-Wafi Frizzy: AI web apps, data dashboards, and content.",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f2ec",
    theme_color: "#0e0f1a",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/brand/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
