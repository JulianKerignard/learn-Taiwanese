/**
 * Long lists carry `.skip-offscreen` (globals.css): the browser neither lays an
 * item out nor fetches its font slices before it comes near the screen, and
 * works with a guessed height until then. Take the class from here, not as a
 * literal, so that the listener below comes with it.
 */
export const SKIP_OFFSCREEN = "skip-offscreen";

/**
 * Gives every item its real height, for a scroll that has to land exactly.
 * Skipping resumes at the next tap or key press, before it can open another
 * page, and moves nothing: by then the browser remembers the real sizes.
 */
export function layOutEverything(): void {
  const { classList } = document.documentElement;
  classList.add("lay-out-everything");
  const resume = () => {
    classList.remove("lay-out-everything");
    window.removeEventListener("pointerdown", resume, true);
    window.removeEventListener("keydown", resume, true);
  };
  window.addEventListener("pointerdown", resume, true);
  window.addEventListener("keydown", resume, true);
}

// Back restores the scroll position in pixels: guessed heights above it would
// bring the reader back to another item than the one they left.
if (typeof window !== "undefined") window.addEventListener("popstate", layOutEverything);
