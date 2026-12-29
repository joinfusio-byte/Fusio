import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Fusio", short_name: "Fusio", description: "Local campaigns and creator communities",
    start_url: "/home", display: "standalone", background_color: "#FAF9FF", theme_color: "#6C3CE9",
    icons: ["192", "512"].flatMap((n) => (["any", "maskable"] as const).map((purpose) => ({ src: `/icon-${n}.png`, sizes: `${n}x${n}`, type: "image/png", purpose }))),
  };
}
