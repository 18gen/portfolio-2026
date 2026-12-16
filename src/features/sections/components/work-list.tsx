import type { Locale } from "@/features/i18n/locale";
import { MESSAGES } from "@/features/i18n/messages";

import type { WorkEntry } from "../content";
import { WorkAccordion } from "./work-accordion";

/** The projects in one language, so the client receives only the words it shows. */
export function WorkList({ entries, locale }: { entries: readonly WorkEntry[]; locale: Locale }) {
  const t = MESSAGES[locale].work;
  return (
    <WorkAccordion
      labels={{ builtWith: t.builtWith }}
      items={entries.map((entry) => {
        const title = entry.title[locale];
        return {
          id: entry.id,
          title,
          summary: entry.summary[locale],
          meta: entry.meta[locale],
          award: entry.award?.[locale],
          tech: entry.tech,
          poster: entry.poster,
          alt: entry.video ? t.recording(title) : t.still(title),
          video: entry.video,
          href: entry.href,
          linkLabel: t.link[entry.link ?? "github"],
          note: entry.note?.[locale],
        };
      })}
    />
  );
}
