import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Peregrine Academy",
    short_name: "Peregrine",
    description: "Sign in to continue your Peregrine Academy course: lessons, quizzes, assignments and progress.",
    start_url: "/",
    display: "standalone",
    background_color: "#fcfaf7",
    theme_color: "#064E3B",
    orientation: "portrait",
    icons: [
      {
        src: "/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
    screenshots: [
      {
        src: "/screenshots/desktop.png",
        sizes: "1898x910",
        type: "image/png",
        form_factor: "wide",
        label: "Peregrine Academy dashboard on desktop",
      },
      {
        src: "/screenshots/mobile.png",
        sizes: "448x800",
        type: "image/png",
        form_factor: "narrow",
        label: "Peregrine Academy dashboard on mobile",
      },
    ],
  };
}
