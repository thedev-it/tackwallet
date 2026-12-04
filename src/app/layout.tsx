import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { Space_Grotesk } from "next/font/google";

import "@/styles/globals.css";
import { THEME_COOKIE, themeOrDefault } from "@/features/theme/theme";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Trackwall",
    template: "%s · Trackwall",
  },
  description:
    "Ton argent Airtel Money, MTN MoMo et espèces au même endroit. Saisie rapide, soldes exacts.",
  applicationName: "Trackwall",
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0E1220" },
    { media: "(prefers-color-scheme: light)", color: "#F4F6FF" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const store = await cookies();
  const theme = themeOrDefault(store.get(THEME_COOKIE)?.value);

  return (
    <html lang="fr" data-theme={theme} className={spaceGrotesk.variable}>
      <body>{children}</body>
    </html>
  );
}
