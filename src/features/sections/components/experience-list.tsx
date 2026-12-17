import type { Locale } from "@/features/i18n/locale";
import { MESSAGES } from "@/features/i18n/messages";

import type { Experience, JobEntry, SchoolEntry } from "../content";
import { dotted, formatLength, formatPeriod, monthIndex, yearOf } from "../months";
import { type BranchColor, branchColor, buildTimeline } from "../timeline";
import { ExperienceTimeline, type TimelineItem } from "./experience-timeline";

const COLOR: Record<BranchColor, string> = {
  orange: "var(--branch-orange)",
  yellow: "var(--branch-yellow)",
  red: "var(--branch-red)",
};

function find<T extends { id: string }>(entries: readonly T[], id: string): T {
  const entry = entries.find((candidate) => candidate.id === id);
  if (!entry) throw new Error(`Nothing called "${id}" in the experience`);
  return entry;
}

/** The timeline in one language: the layout is worked out here, so the client receives only what it draws. */
export function ExperienceList({ experience, locale }: { experience: Experience; locale: Locale }) {
  const t = MESSAGES[locale].experience;
  const { jobs, schools, born } = experience;
  const { rows, lanes, width } = buildTimeline({ jobs, schools, born: born.year });
  const job = (id: string): JobEntry => find(jobs, id);
  const school = (id: string): SchoolEntry => find(schools, id);
  const color = (id: string): string => COLOR[branchColor(lanes[id])];

  const items = rows.map((row): TimelineItem => {
    const common = {
      key: row.key,
      above: row.above,
      below: row.below,
      through: row.through.map((id) => ({ job: id, lane: lanes[id], color: color(id) })),
      crossings: row.crossings,
      space: row.space,
      cut: row.cut,
    };
    switch (row.kind) {
      case "job": {
        const entry = job(row.job);
        const first = monthIndex(entry.start);
        const last = monthIndex(entry.end);
        return {
          ...common,
          kind: "job",
          job: entry.id,
          lane: lanes[entry.id],
          color: color(entry.id),
          date: dotted(last),
          from: dotted(first),
          role: entry.role[locale],
          org: entry.org[locale],
          length: formatLength(first, last, locale),
          period: formatPeriod(first, last, locale),
          team: entry.team && t.team(entry.team[locale]),
          tech: entry.tech,
          points: entry.points[locale],
          logo: entry.logo,
          photos: entry.photos?.map((photo, index, all) => ({
            src: photo.src,
            alt: photo.alt[locale],
            label: t.photo(index + 1, all.length),
          })),
          photosCopy: { label: t.photos(entry.org[locale]), previous: t.previous, next: t.next },
        };
      }
      case "start":
        return { ...common, kind: "start", job: row.job, lane: lanes[row.job], color: color(row.job), date: dotted(row.month) };
      case "school": {
        const entry = school(row.school);
        return {
          ...common,
          kind: "school",
          // A school still to start gives its month; the others, the year they were finished.
          date: entry.status === "starting" ? dotted(row.month) : String(yearOf(row.month)),
          name: entry.name[locale],
          detail: entry.detail[locale],
          status: t.status[entry.status],
          planned: row.planned,
          logo: entry.logo,
        };
      }
      case "birth":
        return { ...common, kind: "birth", date: String(born.year), text: born.place[locale] };
    }
  });

  return <ExperienceTimeline items={items} lanes={width} labels={{ tools: t.tools, done: t.done }} />;
}
