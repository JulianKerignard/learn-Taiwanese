"use client";

import { useState, type ComponentProps } from "react";
import Link from "next/link";

type Props = Omit<ComponentProps<typeof Link>, "prefetch" | "onMouseEnter" | "onTouchStart" | "onFocus">;

/**
 * A link that prefetches when the reader reaches for it, not when it scrolls
 * into view.
 *
 * Every page here is static, so next/link's default downloads the whole payload
 * of each visible destination: the desktop navbar alone cost 140 to 260 KB per
 * page load (the dictionary is 73 KB, the kanji course 60), and so did opening
 * the mobile menu. Pointing, touching or tabbing to the link starts the same
 * prefetch a few hundred milliseconds before the click lands.
 *
 * For navigation and long lists. The one obvious next step of a page — resume,
 * next unit — keeps next/link and its prefetch on sight.
 */
export default function IntentLink(props: Props) {
  const [intent, setIntent] = useState(false);
  const reach = () => setIntent(true);
  return (
    <Link {...props} prefetch={intent ? null : false} onMouseEnter={reach} onTouchStart={reach} onFocus={reach} />
  );
}
