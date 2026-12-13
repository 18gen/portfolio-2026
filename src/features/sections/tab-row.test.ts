import { describe, expect, it } from "vitest";

import { rowAt, type TabSizes } from "./tab-row";

/** A phone: each tab a 36px square, a label opening beside its icon (net of the icon's narrower margin). */
const phone: TabSizes = { closed: [36, 36, 36, 36], open: [113, 122, 82, 102], label: [81, 90, 50, 70], gap: 2 };

describe("rowAt", () => {
  it("is the row at rest on a whole tab", () => {
    const row = rowAt(1, phone);
    expect(row.open).toEqual([0, 1, 0, 0]);
    expect(row.label).toEqual([0, 90, 0, 0]);
    expect(row.pill).toEqual({ left: 38, width: 122 });
  });

  it("opens the next tab and closes the last one as far as the panels have gone", () => {
    const row = rowAt(0.25, phone);
    expect(row.open).toEqual([0.75, 0.25, 0, 0]);
    expect(row.label).toEqual([60.75, 22.5, 0, 0]);
  });

  it("moves each edge of the pill as far from one tab's to the other's", () => {
    // Halfway the first tab is 74.5px wide and the second, from 76.5px, 79px.
    const row = rowAt(0.5, phone);
    expect(row.pill.left).toBeCloseTo(38.25);
    expect(row.pill.left + row.pill.width).toBeCloseTo(115);
  });

  it("stays at either end", () => {
    expect(rowAt(-0.2, phone)).toEqual(rowAt(0, phone));
    expect(rowAt(3.3, phone)).toEqual(rowAt(3, phone));
  });

  it("only moves the pill where the labels always show", () => {
    const wide: TabSizes = { closed: [90, 100, 60, 80], open: [90, 100, 60, 80], label: [90, 100, 60, 80], gap: 2 };
    const row = rowAt(2.5, wide);
    expect(row.pill.left).toBeCloseTo(225);
    expect(row.pill.width).toBeCloseTo(70);
  });
});
