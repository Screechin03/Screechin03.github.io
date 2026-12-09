import type { Metadata, Viewport } from "next";
import { Cinzel, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { profile } from "@/lib/data";

// Cinzel: proportions of Roman inscriptional capitals. Cormorant: a classical old-style serif.
const display = Cinzel({ subsets: ["latin"], weight: ["400", "600", "700", "800", "900"], variable: "--font-display" });
const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600", "700"], style: ["normal", "italic"], variable: "--font-serif" });

export const metadata: Metadata = {
  title: `${profile.firstName} ${profile.lastName} — ${profile.tagline}`,
  description: profile.intro,
};

export const viewport: Viewport = { themeColor: "#f3eee4" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${serif.variable}`}>
      <body className="loading" suppressHydrationWarning>{children}</body>
    </html>
  );
}
