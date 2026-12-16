import { describe, expect, it } from "vitest";

import { PROFILE } from "@/features/profile/profile";
import { ARTICLES, EXPERIENCE, WORK, published } from "@/features/sections/content";

import { buildLlmsTxt } from "./llms-txt";

describe("buildLlmsTxt", () => {
  const text = buildLlmsTxt();

  it("opens with the name and the summary", () => {
    expect(text.startsWith(`# ${PROFILE.name.en}\n\n> ${PROFILE.summary.en}\n`)).toBe(true);
  });

  it("gives the Japanese name and its reading", () => {
    expect(text).toContain("市橋 源 (いちはし げん)");
  });

  it("leaves drafts and their placeholders out", () => {
    expect(text).not.toMatch(/\[(Role|Organization|Project|Article title|Year|20XX)/);
    for (const entry of WORK.filter((work) => work.draft)) expect(text).not.toContain(entry.title.en);
  });

  it("lists every published project and article with its link", () => {
    for (const entry of published(WORK)) expect(text).toContain(entry.href ? `[${entry.title.en}](${entry.href})` : `- ${entry.title.en} (`);
    for (const entry of published(ARTICLES)) expect(text).toContain(`[${entry.title}](${entry.href})`);
  });

  it("names the prizes a project won, and the year it was made", () => {
    const won = published(WORK).filter((entry) => entry.award);
    expect(won.length).toBeGreaterThan(0);
    for (const entry of won) expect(text).toContain(entry.award?.en);
    for (const entry of published(WORK)) {
      if (entry.alsoWon) expect(text).toContain(entry.alsoWon.en);
      expect(text).toContain(`(${entry.meta.en} · ${entry.year}`);
    }
  });

  it("lists every job with what was done there, and every school", () => {
    for (const job of EXPERIENCE.jobs) {
      expect(text).toContain(`${job.role.en}, ${job.org.en}`);
      for (const point of job.points.en) expect(text).toContain(`  - ${point}\n`);
    }
    expect(text).toContain("- Jun – Aug 2025: Software Engineer Intern, Woven by Toyota (Arene Simulation team; Python, Blender, Unreal Engine)\n");
    for (const school of EXPERIENCE.schools) expect(text).toContain(`: ${school.name.en} (${school.detail.en})`);
    expect(text).toContain("- Starting Apr 2027: Hamamatsu University School of Medicine (Medicine · Shizuoka, Japan)\n");
  });

  it("links pages with absolute URLs", () => {
    const links = [...text.matchAll(/\]\(([^)]+)\)/g)].map((match) => match[1]);
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) expect(() => new URL(link)).not.toThrow();
  });
});
