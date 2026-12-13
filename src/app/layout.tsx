import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-500.css";
import "@fontsource/dm-sans/latin-700.css";
import "@/app/globals.css";
import "@/features/gallery/gallery.css";
export const metadata = {
  title: "InviteCraft — Invitations, Reimagined",
  description:
    "Design interactive invitations with animated openings, personal guest passes and easy RSVPs.",
  openGraph: {
    title: "InviteCraft — Invitations, Reimagined",
    description: "Create and share a beautiful invitation in minutes.",
    type: "website",
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
