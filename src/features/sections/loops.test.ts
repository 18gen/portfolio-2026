import { describe, expect, it } from "vitest";

import { loopPolicy } from "./loops";

describe("loopPolicy", () => {
  it("fetches every loop ahead on a computer", () => {
    expect(loopPolicy({ saveData: false, reducedMotion: false, finePointer: true })).toBe("ahead");
  });

  it("fetches a loop only as its row opens on a phone or a tablet", () => {
    expect(loopPolicy({ saveData: false, reducedMotion: false, finePointer: false })).toBe("on-open");
  });

  it("fetches a loop only as its row opens for someone saving data, even on a computer", () => {
    expect(loopPolicy({ saveData: true, reducedMotion: false, finePointer: true })).toBe("on-open");
  });

  it("never fetches a loop for someone asking for less motion, since none plays", () => {
    expect(loopPolicy({ saveData: false, reducedMotion: true, finePointer: true })).toBe("never");
    expect(loopPolicy({ saveData: true, reducedMotion: true, finePointer: false })).toBe("never");
  });
});
