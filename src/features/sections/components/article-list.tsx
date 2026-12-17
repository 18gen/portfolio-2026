import { ArrowUpRight } from "lucide-react";
import Image from "next/image";

import type { Locale } from "@/features/i18n/locale";
import { MESSAGES } from "@/features/i18n/messages";

import type { ArticleEntry } from "../content";

/** Articles as rows: what and where on the left, the article's picture on the right. */
export function ArticleList({ entries, locale }: { entries: readonly ArticleEntry[]; locale: Locale }) {
  const t = MESSAGES[locale].articles;
  return (
    <ul className="max-w-160 border-b border-white/8">
      {entries.map((entry) => (
        <li key={entry.href}>
          <a
            href={entry.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group grid grid-cols-[minmax(0,1fr)_clamp(96px,22vw,152px)] items-center gap-x-[clamp(16px,3vw,24px)] border-t border-white/8 py-3.5 focus-ring"
          >
            <span className="flex min-w-0 flex-col gap-1.5">
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[13px] leading-5 text-muted-foreground">
                {entry.date && (
                  <>
                    <time dateTime={entry.date}>{entry.date.replaceAll("-", ".")}</time>
                    <span aria-hidden>·</span>
                  </>
                )}
                <span className="font-sans text-sm">{entry.outlet[locale]}</span>
              </span>
              <span lang={entry.lang} className="text-[17px] leading-6 font-medium text-pretty text-title transition-colors duration-160 group-hover:text-foreground lg:text-base lg:leading-[23px]">
                {entry.title}
              </span>
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-sm leading-5 text-muted-foreground">
                <span>{entry.kind[locale]}</span>
                {entry.lang !== locale && (
                  <span aria-hidden className="rounded-sm px-1.5 py-[3px] font-mono text-[11px] leading-none tracking-[0.04em] text-[#a1a1aa] ring-1 ring-white/16 ring-inset">
                    {entry.lang.toUpperCase()}
                  </span>
                )}
                <ArrowUpRight
                  aria-hidden
                  className="size-3.5 -translate-x-[3px] translate-y-[3px] text-foreground opacity-0 [transition:opacity_160ms_ease,translate_480ms_var(--ease-calm)] group-hover:translate-0 group-hover:opacity-100 motion-reduce:transition-none"
                />
                <span className="sr-only">{t.newTab}</span>
              </span>
            </span>
            <span className="relative block aspect-[16/10] overflow-hidden rounded-lg bg-picture">
              <Image
                src={entry.image}
                alt=""
                fill
                sizes="152px"
                className="object-cover opacity-86 [transition:scale_700ms_var(--ease-calm),opacity_200ms_ease] group-hover:scale-104 group-hover:opacity-100 motion-reduce:transition-none"
              />
              <span className="absolute inset-0 rounded-lg ring-1 ring-white/10 ring-inset" />
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
