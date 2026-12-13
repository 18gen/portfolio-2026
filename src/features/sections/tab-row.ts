/** The sizes the tab row is drawn from while a swipe drags it, measured once as the swipe begins. */
export interface TabSizes {
  /** Each tab's width (px) with its label closed, and open. The same where labels always show, from sm. */
  closed: readonly number[];
  open: readonly number[];
  /** Each label's full width (px). */
  label: readonly number[];
  /** The space between tabs (px). */
  gap: number;
}

/** The tab row part-way between two tabs. */
export interface RowShape {
  /** How open each tab is, from 0 (its icon alone) to 1. */
  open: number[];
  /** How much of each label shows (px). */
  label: number[];
  /** Where the pill is, from the row's left edge (px). */
  pill: { left: number; width: number };
}

const lerp = (from: number, to: number, share: number) => from + (to - from) * share;

/**
 * The tab row with the panels `position` tabs along, 1.5 being halfway from the second tab to the third.
 * The two tabs either side are each as open as the panels are near them, and the pill's edges are as far
 * from one tab's to the other's. Past either end the row stays at that end.
 */
export function rowAt(position: number, sizes: TabSizes): RowShape {
  const count = sizes.open.length;
  const at = Math.min(Math.max(position, 0), Math.max(count - 1, 0));
  const open = sizes.open.map((_, tab) => Math.max(0, 1 - Math.abs(at - tab)));
  const widths = open.map((share, tab) => lerp(sizes.closed[tab] ?? 0, sizes.open[tab] ?? 0, share));
  const lefts: number[] = [];
  widths.reduce((left, width) => {
    lefts.push(left);
    return left + width + sizes.gap;
  }, 0);
  const label = open.map((share, tab) => share * (sizes.label[tab] ?? 0));
  if (count < 2) return { open, label, pill: { left: 0, width: widths[0] ?? 0 } };

  const from = Math.min(Math.floor(at), count - 2);
  const share = at - from;
  const edge = (tab: number, side: 0 | 1) => (lefts[tab] ?? 0) + side * (widths[tab] ?? 0);
  const left = lerp(edge(from, 0), edge(from + 1, 0), share);
  const right = lerp(edge(from, 1), edge(from + 1, 1), share);
  return { open, label, pill: { left, width: right - left } };
}
