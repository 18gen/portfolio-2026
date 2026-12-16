import { describe, expect, it } from "vitest";

import { byYear } from "./work-years";

describe("byYear", () => {
  it("puts the newest year first, whatever order the projects came in", () => {
    const groups = byYear([
      { id: "a", year: 2023 },
      { id: "b", year: 2025 },
      { id: "c", year: 2024 },
    ]);
    expect(groups.map((group) => group.year)).toEqual([2025, 2024, 2023]);
  });

  it("keeps each year's projects in the order they were given", () => {
    const groups = byYear([
      { id: "a", year: 2024 },
      { id: "b", year: 2023 },
      { id: "c", year: 2024 },
    ]);
    expect(groups).toEqual([
      { year: 2024, entries: [{ id: "a", year: 2024 }, { id: "c", year: 2024 }] },
      { year: 2023, entries: [{ id: "b", year: 2023 }] },
    ]);
  });

  it("has no groups for no projects", () => {
    expect(byYear([])).toEqual([]);
  });
});
