"use client";

import { Noto_Sans_JP } from "next/font/google";

/** Loaded through EditionFont only: importing this module anywhere else ships its CSS to every page. */
export const notoSansJP = Noto_Sans_JP({ weight: "variable", display: "swap", preload: false });

export default function FontJP() {
  return null;
}
