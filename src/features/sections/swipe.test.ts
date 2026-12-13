import { describe, expect, it } from "vitest";

import { axisOf, followOffset, settleTime, swipeTarget } from "./swipe";

describe("axisOf", () => {
  it("waits until the finger has moved 10px", () => {
    expect(axisOf(6, 4)).toBeNull();
    expect(axisOf(-9, 0)).toBeNull();
  });

  it("is sideways when the move is more sideways than up or down", () => {
    expect(axisOf(-12, 5)).toBe("x");
    expect(axisOf(14, -13)).toBe("x");
  });

  it("is up or down otherwise", () => {
    expect(axisOf(4, 12)).toBe("y");
    expect(axisOf(11, -11)).toBe("y");
  });
});

describe("followOffset", () => {
  it("follows the finger where there is a tab that way", () => {
    expect(followOffset(-80, 1, 4)).toBe(-80);
    expect(followOffset(60, 1, 4)).toBe(60);
  });

  it("moves a quarter as far past either end", () => {
    expect(followOffset(80, 0, 4)).toBe(20);
    expect(followOffset(-80, 3, 4)).toBe(-20);
  });
});

describe("swipeTarget", () => {
  const base = { width: 340, index: 1, count: 4 };

  it("shows the next tab when moved left past 30%, the one before when moved right", () => {
    expect(swipeTarget({ ...base, dx: -110, velocity: 0 })).toBe(2);
    expect(swipeTarget({ ...base, dx: 110, velocity: 0 })).toBe(0);
  });

  it("springs back when moved slowly less than 30%", () => {
    expect(swipeTarget({ ...base, dx: -90, velocity: -0.1 })).toBeNull();
  });

  it("changes on a quick flick of at least 24px the same way", () => {
    expect(swipeTarget({ ...base, dx: -30, velocity: -0.8 })).toBe(2);
    expect(swipeTarget({ ...base, dx: -20, velocity: -0.8 })).toBeNull();
    expect(swipeTarget({ ...base, dx: -30, velocity: 0.8 })).toBeNull();
  });

  it("stays at either end", () => {
    expect(swipeTarget({ ...base, index: 0, dx: 200, velocity: 1 })).toBeNull();
    expect(swipeTarget({ ...base, index: 3, dx: -200, velocity: -1 })).toBeNull();
  });

  it("does nothing for no movement", () => {
    expect(swipeTarget({ ...base, dx: 0, velocity: 0 })).toBeNull();
  });
});

describe("settleTime", () => {
  it("is longer the farther the panels still have to go", () => {
    expect(settleTime(0.25)).toBe(265);
    expect(settleTime(0.7)).toBe(382);
  });

  it("stays between 200ms and 420ms", () => {
    expect(settleTime(0)).toBe(200);
    expect(settleTime(1)).toBe(420);
    expect(settleTime(3)).toBe(420);
  });
});
