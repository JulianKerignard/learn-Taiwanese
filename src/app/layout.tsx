import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

/**
 * French, pinyin and rōmaji, ahead of the characters' face: that one draws ’, “
 * and the like full-width, which opened a gap after every apostrophe.
 *
 * Archivo (SIL Open Font License), variable in weight and width, cut to what the
 * app sets: 400–800, 84–100 % wide, French, and the accented vowels of pinyin
 * and rōmaji. Google serves those vowels in its "latin-ext" slice, which nearly
 * every page would fetch on top of "latin": 176 KB for the two, 56 for this
 * file. The zhuyin tone marks (ˊ ˇ ˋ ˙) are left to the characters' face, which
 * draws them to match its symbols.
 *
 * To regenerate: fetch fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&text=<characters>,
 * then fontTools' `varLib.instancer <file> wdth=84:100 wght=400:800`.
 * The characters' faces are per edition: see src/fonts/EditionFont.tsx.
 */
const archivo = localFont({
  src: "../fonts/archivo.woff2",
  weight: "400 800",
  display: "swap",
  variable: "--font-archivo",
  declarations: [
    { prop: "font-stretch", value: "84% 100%" },
    { prop: "unicode-range", value: "U+20-7E, U+A0-FF, U+100-2BF, U+2C6, U+2DA, U+2000-22FF" },
  ],
});

export const metadata: Metadata = {
  title: "Apprendre une langue",
  description: "Mandarin taïwanais et japonais pour francophones",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // The interface is French throughout; content carries its own lang attribute.
  return (
    <html lang="fr" className={archivo.variable}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
