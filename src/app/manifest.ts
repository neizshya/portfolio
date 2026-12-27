import { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Mochamad Nurul Adzan - Fullstack Developer Portfolio",
    short_name: "M. Nurul Adzan",
    description:
      "Interactive 3D portfolio showcasing Fullstack development projects by Mochamad Nurul Adzan",
    start_url: "/",
    display: "standalone",
    background_color: "#1b1522",
    theme_color: "#1b1522",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/icon",
        sizes: "96x96",
        type: "image/png",
      },
    ],
  };
}
