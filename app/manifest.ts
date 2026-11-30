import type { MetadataRoute } from "next";

// Lets people install Twist My Story on their phone's home screen. All icons live in public/icons.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Twist My Story",
    short_name: "TwistMyStory",
    description: "Deux plumes, une histoire, sans retour en arrière.",
    start_url: "/",
    display: "standalone",
    background_color: "#fbf9f4",
    theme_color: "#fbf9f4",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
