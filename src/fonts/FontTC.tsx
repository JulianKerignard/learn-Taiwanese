"use client";

import { Noto_Sans_TC } from "next/font/google";

/** Loaded through EditionFont only: importing this module anywhere else ships its CSS to every page. */
export const notoSansTC = Noto_Sans_TC({ weight: "variable", display: "swap", preload: false });

export default function FontTC() {
  return null;
}
