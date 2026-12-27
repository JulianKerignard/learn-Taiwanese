"use client";

import { Iansui } from "next/font/google";

/** Loaded through EditionFont only: importing this module anywhere else ships its CSS to every page. */
export const iansui = Iansui({ weight: "400", display: "swap", preload: false });

export default function FontTC() {
  return null;
}
