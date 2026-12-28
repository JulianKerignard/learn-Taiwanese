/** Scrolls no further than it takes to see all of it, `scroll-margin` included. */
export function bringIntoView(element: HTMLElement) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
}
