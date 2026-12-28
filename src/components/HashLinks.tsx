"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";

/**
 * A link to another view of the page one is on (/progress#reglages, in its
 * footer) changes the address without an event: next/link writes the history
 * itself. useHashView() hears of it from here.
 */
export default function HashLinks() {
  return (
    <Suspense>
      <Follow />
    </Suspense>
  );
}

function Follow() {
  // A new object for every address, whatever part of it has changed.
  const address = useSearchParams();
  useEffect(() => {
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }, [address]);
  return null;
}
