/** Whether the visitor has asked for less motion. Read each time: the setting can change while the page is open. */
export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
