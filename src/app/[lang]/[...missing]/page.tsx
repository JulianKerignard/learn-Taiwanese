import type { Metadata } from "next";
import { notFound } from "next/navigation";

/**
 * Any address of an edition that no route answers. Left to the router, it would
 * be the page of the whole site; from here, `not-found.tsx` answers for the
 * edition, with its navigation.
 */
export function generateMetadata(): Metadata {
  notFound();
}

export default function Missing() {
  notFound();
}
