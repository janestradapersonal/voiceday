import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "VoiceDay — Your voice. Your story. Your English.",
    short_name: "VoiceDay",
    description: "A voice diary that helps you improve your English every day.",
    start_url: "/home",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fff8ec",
    theme_color: "#fff8ec",
    categories: ["education", "lifestyle", "productivity"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Record today", short_name: "Record", url: "/diary/record", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Write today", short_name: "Write", url: "/diary/record?mode=write", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Daily English", short_name: "Learn", url: "/learn", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
