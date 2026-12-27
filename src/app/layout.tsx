import type { Metadata } from "next";
import { Noto_Sans } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

// French text is set in Noto Sans, ahead of the CJK faces: those draw ’, “ and
// the like full-width, which opened a gap after every apostrophe (L’ accent).
// Same design family, so Latin text looks exactly as before.
// The CJK faces are per edition: see src/fonts/EditionFont.tsx.
const notoSans = Noto_Sans({
  subsets: ["latin"],
  weight: "variable",
  display: "swap",
  variable: "--font-noto-latin",
});

// The accented vowels of pinyin and rōmaji and the zhuyin tone marks (bar the
// neutral tone's ˙, which the CJK face draws at mid-height). Google files them in Noto Sans's "latin-ext" slice, 164 KB for the 40-odd glyphs
// used here, on nearly every page; this subset of the same font weighs 9 KB and
// comes first in --font-sans. A character outside the range below still falls
// through to the full slice, so nothing can go missing.
// Regenerate: fonts.googleapis.com/css2?family=Noto+Sans:wght@400..700&text=<characters>
const notoSansAccents = localFont({
  src: "../fonts/noto-sans-accents.woff2",
  weight: "400 700",
  display: "swap",
  adjustFontFallback: false,
  variable: "--font-noto-accents",
  declarations: [
    {
      prop: "unicode-range",
      value: "U+100-101, U+112-113, U+11A-11B, U+12A-12B, U+14C-14D, U+16A-16B, U+1CD-1DC, U+2C7, U+2C9-2CB",
    },
  ],
});

export const metadata: Metadata = {
  title: "Apprendre une langue",
  description: "Mandarin taïwanais et japonais pour francophones",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // The interface is French throughout; content carries its own lang attribute.
  return (
    <html lang="fr" className={`${notoSans.variable} ${notoSansAccents.variable}`}>
      <body className="min-h-screen bg-surface">{children}</body>
    </html>
  );
}
