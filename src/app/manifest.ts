import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "InviteCraft — Invitations, Reimagined",
    short_name: "InviteCraft",
    start_url: "/",
    display: "standalone",
    background_color: "#faf8f3",
    theme_color: "#bc482b",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
