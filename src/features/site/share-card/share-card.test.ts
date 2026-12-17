import { describe, expect, it } from "vitest";

import { PROFILE } from "@/features/profile/profile";

import { missingGlyphs } from "./glyphs";

describe("the share card's fonts", () => {
  it("hold every character of the English name and headline", () => {
    expect(missingGlyphs(PROFILE.name.en + PROFILE.headline.en.join(""), "latin")).toEqual([]);
  });

  it("hold every character of the Japanese name and headline (a new kanji needs the fonts cut again)", () => {
    expect(missingGlyphs(PROFILE.name.ja + PROFILE.headline.ja.join(""), "japanese")).toEqual([]);
  });

  it("say which characters they lack", () => {
    expect(missingGlyphs("市橋 源 先生", "japanese")).toEqual(["先", "生"]);
    expect(missingGlyphs("Gen → Ichihashi", "latin")).toEqual(["→"]);
  });
});
