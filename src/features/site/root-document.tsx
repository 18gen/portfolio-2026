import { Geist, Geist_Mono } from "next/font/google";

import "@/app/globals.css";
import type { Locale } from "@/features/i18n/locale";

// Not preloaded: font-sans asks for the system font first (globals.css), so Apple devices never use Geist and
// should not spend the first second fetching it. Elsewhere it arrives a moment later, over a fallback sized to match.
const geist = Geist({ variable: "--font-geist", subsets: ["latin"], preload: false });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

/** The <html> of every page. English and Japanese pages have separate root layouts, so <html lang> is right on the server. */
export function RootDocument({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <html lang={locale} className={`dark ${geist.variable} ${geistMono.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
