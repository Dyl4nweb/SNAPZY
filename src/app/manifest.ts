import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SNAPZY — Online Photo Booth Platform",
    short_name: "SNAPZY",
    description:
      "Snap it. Style it. Save it. Create unforgettable photo strips and collages right from your browser camera.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF8F5",
    theme_color: "#171717",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
