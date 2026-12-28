"use client";

import { useEffect } from "react";
import { addStudyTime, updateStreak } from "@/lib/storage";

/** Files the minutes a page has been on screen, once the learner leaves it. */
export function useStudyTime() {
  useEffect(() => {
    let active = 0;
    /** When the page last came on screen; null while it is hidden. */
    let since: number | null = Date.now();

    function pause() {
      if (since !== null) active += Date.now() - since;
      since = null;
    }

    function onVisibilityChange() {
      pause();
      if (!document.hidden) since = Date.now();
    }

    // Closing or reloading the tab never unmounts the page, and a page restored
    // from the back/forward cache goes on: what is filed leaves the count.
    function save() {
      const visible = since !== null;
      pause();
      if (visible) since = Date.now();
      const minutes = Math.round(active / 60000);
      if (minutes > 0) {
        addStudyTime(minutes);
        // The calendar stamps a day that has minutes: the streak has to count it too.
        updateStreak();
      }
      active = 0;
    }

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", save);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", save);
      save();
    };
  }, []);
}
