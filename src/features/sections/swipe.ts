/** How a sideways swipe on the panels behaves. */
export const SWIPE = {
  /** Sideways movement (px) that makes a touch a swipe, once it is also more sideways than up or down. */
  start: 10,
  /** Share of the panels' width past which letting go changes tab. */
  distance: 0.3,
  /** A flick changes tab too: at least this fast (px/ms)… */
  speed: 0.5,
  /** …and at least this far (px). */
  flick: 24,
  /** Share of the finger's movement the panel follows where there is no tab that way. */
  edge: 0.25,
} as const;

/** The curve the panels and the tab row finish a swipe on once the finger lets go: quick at first, as the finger was. */
export const SETTLE_EASE = "cubic-bezier(0.33, 1, 0.68, 1)";

/**
 * How long (ms) the panels and the tab row take to finish a swipe, given the share of the way between two
 * tabs still to go: 200ms for a short way, up to 420ms for the whole of it.
 */
export function settleTime(remaining: number): number {
  return Math.round(Math.min(Math.max(200 + 260 * remaining, 200), 420));
}

/** Which way a touch is going, once it has moved far enough to tell: sideways, up or down, or not yet. */
export function axisOf(dx: number, dy: number): "x" | "y" | null {
  if (Math.abs(dx) >= SWIPE.start && Math.abs(dx) > Math.abs(dy)) return "x";
  if (Math.abs(dy) >= SWIPE.start) return "y";
  return null;
}

/** Where the panel sits for a finger dx px from where it began: with it, or a quarter as far past an end. */
export function followOffset(dx: number, index: number, count: number): number {
  const blocked = (dx > 0 && index <= 0) || (dx < 0 && index >= count - 1);
  return blocked ? dx * SWIPE.edge : dx;
}

/**
 * The tab to show when the finger lets go, or null to spring back. Moving left shows the next tab, as when
 * turning a page. It changes past 30% of the width, or on a quick flick the same way.
 */
export function swipeTarget({
  dx,
  velocity,
  width,
  index,
  count,
}: {
  /** How far the finger went (px), left negative. */
  dx: number;
  /** How fast it was going as it let go (px/ms), left negative. */
  velocity: number;
  width: number;
  index: number;
  count: number;
}): number | null {
  if (dx === 0) return null;
  const next = dx < 0 ? index + 1 : index - 1;
  if (next < 0 || next >= count) return null;
  const far = Math.abs(dx) >= width * SWIPE.distance;
  const flick = Math.abs(dx) >= SWIPE.flick && Math.abs(velocity) >= SWIPE.speed && Math.sign(velocity) === Math.sign(dx);
  return far || flick ? next : null;
}
