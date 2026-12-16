import type { Locale } from "@/features/i18n/locale";
import { MESSAGES } from "@/features/i18n/messages";

import type { WorkEntry } from "../content";
import { byYear } from "../work-years";
import { WorkAccordion, type WorkItem } from "./work-accordion";

/** The projects in one language, under their years, so the client receives only the words it shows. */
export function WorkList({ entries, locale }: { entries: readonly WorkEntry[]; locale: Locale }) {
  const t = MESSAGES[locale].work;
  const item = (entry: WorkEntry): WorkItem => {
    const title = entry.title[locale];
    const shots = [
      {
        poster: entry.poster,
        alt: entry.posterAlt?.[locale] ?? (entry.video ? t.recording(title) : t.still(title)),
        video: entry.video,
      },
      ...(entry.gallery ?? []).map((shot) => ({ poster: shot.poster, alt: shot.alt[locale], video: shot.video })),
    ];
    return {
      id: entry.id,
      title,
      summary: entry.summary[locale],
      meta: entry.meta[locale],
      award: entry.award?.[locale],
      alsoWon: entry.alsoWon?.[locale],
      tech: entry.tech,
      shots: shots.map((shot, index) => ({ ...shot, label: t.show(index + 1, shots.length) })),
      picturesLabel: t.pictures(title),
      href: entry.href,
      linkLabel: t.link[entry.link ?? "github"],
      note: entry.note?.[locale],
    };
  };
  return (
    <WorkAccordion
      labels={{ builtWith: t.builtWith }}
      groups={byYear(entries).map((group) => ({
        year: group.year,
        count: t.count(group.entries.length),
        items: group.entries.map(item),
      }))}
    />
  );
}
