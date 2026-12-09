import type { Metadata, Viewport } from "next";
// Fonts are served by this site (not by Google), so visitors' addresses are not sent to a third party.
import "@fontsource/eb-garamond/400.css";
import "@fontsource/eb-garamond/400-italic.css";
import "@fontsource/eb-garamond/500.css";
import "@fontsource/im-fell-english/400.css";
import "@fontsource/im-fell-english/400-italic.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "./ds.css";
import "./app.css";

export const metadata: Metadata = {
  title: "Twist My Story",
  description: "Deux plumes, une histoire, sans retour en arrière.",
  applicationName: "Twist My Story",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/favicon-32.png", type: "image/png", sizes: "32x32" },
    ],
    apple: "/icons/apple-touch-icon-180.png",
  },
  // Only the production site may appear in search engines; the beta and previews stay hidden.
  ...(process.env.VERCEL_ENV !== "production" && { robots: { index: false, follow: false } }),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fbf9f4",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
