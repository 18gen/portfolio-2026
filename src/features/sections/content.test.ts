import { existsSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { ARTICLES, EXPERIENCE, WORK } from "./content";

describe("ARTICLES", () => {
  it("lists the articles newest first", () => {
    // ISO dates sort as text; an article without a date can sit anywhere.
    const dates = ARTICLES.flatMap((entry) => (entry.date ? [entry.date] : []));
    expect(dates).toEqual([...dates].sort().reverse());
  });
});

describe("EXPERIENCE", () => {
  it("has every job's photos in /public", () => {
    const files = EXPERIENCE.jobs.flatMap((job) => (job.photos ?? []).map((photo) => photo.src));
    expect(files.filter((file) => !existsSync(join(process.cwd(), "public", file)))).toEqual([]);
  });
});

describe("WORK", () => {
  it("has every picture and loop it names in /public", () => {
    const files = WORK.flatMap((entry) => [
      entry.poster,
      entry.video,
      ...(entry.gallery ?? []).flatMap((shot) => [shot.poster, shot.video]),
    ]);
    const missing = files.filter((file): file is string => file !== undefined && !existsSync(join(process.cwd(), "public", file)));
    expect(missing).toEqual([]);
  });

  it("lists the projects newest year first", () => {
    const years = WORK.map((entry) => entry.year);
    expect(years).toEqual([...years].sort((a, b) => b - a));
  });

  it("leaves the year out of each event line: the list shows it above", () => {
    for (const entry of WORK) {
      expect(entry.meta.en).not.toMatch(/\b(19|20)\d\d\b/);
      expect(entry.meta.ja).not.toMatch(/\b(19|20)\d\d\b/);
    }
  });

  it("shows no picture twice in one project", () => {
    for (const entry of WORK) {
      const posters = [entry.poster, ...(entry.gallery ?? []).map((shot) => shot.poster)];
      expect(new Set(posters).size).toBe(posters.length);
    }
  });
});
