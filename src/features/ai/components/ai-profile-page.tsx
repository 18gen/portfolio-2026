import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { LanguageSwitch } from "@/features/i18n/language-switch";
import { localePath, type Locale } from "@/features/i18n/locale";
import { MESSAGES } from "@/features/i18n/messages";
import { PROFILE } from "@/features/profile/profile";
import { ARTICLES, EXPERIENCE, WORK, published } from "@/features/sections/content";
import { jobPeriod, jobsByDate, schoolsByDate, schoolWhen } from "@/features/sections/experience";

import { nameIn, profileFacts } from "../facts";
import { profileJsonLd } from "../json-ld";
import { JsonLd } from "./json-ld";

const LINK = "rounded-sm transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hot";

/**
 * /ai: the facts about Gen as a plain page that search engines and assistants can read and quote.
 * Server-rendered, no client script of its own. Drafts are left out.
 */
export function AiProfilePage({ locale }: { locale: Locale }) {
  const t = MESSAGES[locale].aiPage;
  const e = MESSAGES[locale].experience;
  const articles = published(ARTICLES);

  return (
    <main className="px-[clamp(24px,6vw,76px)] pt-10 pb-18">
      <JsonLd data={profileJsonLd(locale, "/ai")} />
      <div className="mx-auto max-w-180">
        <nav className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
          <Link href={localePath(locale, "/")} className={`${LINK} -ml-0.5 inline-flex items-center gap-1.5`}>
            <ArrowLeft aria-hidden className="size-4" />
            {PROFILE.name[locale]}
          </Link>
          <div className="flex items-center gap-3">
            <a href="/llms.txt" className={`${LINK} font-mono text-xs`}>
              llms.txt
            </a>
            <LanguageSwitch locale={locale} path="/ai" />
          </div>
        </nav>

        <header className="mt-18">
          <p className="text-xs leading-[1.4] tracking-[0.28em] text-muted-foreground uppercase">{t.title}</p>
          <h1 className="mt-3.5 text-[32px] leading-tight font-medium">{nameIn(locale)}</h1>
          <p className="mt-4 text-[17px] leading-[1.75]">{PROFILE.summary[locale]}</p>
          <p className="mt-3 font-mono text-xs text-muted-foreground">
            {t.updated} <time dateTime={PROFILE.updated}>{PROFILE.updated}</time>
          </p>
        </header>

        <Section title={t.facts}>
          <Rows rows={profileFacts(locale).map((fact) => [fact.label, fact.value])} />
        </Section>

        <Section title={t.experience}>
          <Rows
            rows={jobsByDate(EXPERIENCE).map((job) => [
              jobPeriod(job, locale),
              <>
                {job.role[locale]} · {job.org[locale]}
                {job.team && <span className="text-muted-foreground"> · {e.team(job.team[locale])}</span>}
                <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[#d4d4d8] marker:text-white/25">
                  {job.points[locale].map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <span className="mt-1.5 block text-muted-foreground">{job.tech.join(", ")}</span>
              </>,
            ])}
          />
        </Section>

        <Section title={t.education}>
          <Rows rows={schoolsByDate(EXPERIENCE).map((school) => [schoolWhen(school, locale), `${school.name[locale]} · ${school.detail[locale]}`])} />
        </Section>

        <Section title={t.work}>
          <Rows
            rows={published(WORK).map((entry) => [
              entry.title[locale],
              <>
                {entry.summary[locale]}{" "}
                <span className="text-muted-foreground">
                  {[entry.meta[locale], entry.year, entry.award?.[locale], entry.alsoWon?.[locale], entry.tech.join(", ")].filter(Boolean).join(" · ")}
                </span>
                {entry.href && (
                  <>
                    {" "}
                    <a href={entry.href} className={`${LINK} text-muted-foreground underline underline-offset-3`}>
                      {t.workLink[entry.link ?? "github"]}
                    </a>
                  </>
                )}
              </>,
            ])}
          />
        </Section>

        <Section title={t.articles}>
          {articles.length > 0 ? (
            <Rows
              rows={articles.map((entry) => [
                entry.date ?? "—",
                <>
                  <a href={entry.href} lang={entry.lang} className={`${LINK} text-foreground`}>
                    {entry.title}
                  </a>{" "}
                  <span className="text-muted-foreground">
                    {entry.outlet[locale]} · {entry.kind[locale]}
                  </span>
                </>,
              ])}
            />
          ) : (
            <p className="border-t border-white/8 py-3 text-[15px] leading-6 text-muted-foreground">{t.noArticles}</p>
          )}
        </Section>

        <Section title={t.describe}>
          <p className="rounded-xl bg-white/4 px-4.5 py-4 text-[15px] leading-[1.7] ring-1 ring-white/8 ring-inset">
            {PROFILE.oneLine[locale]}
          </p>
        </Section>

        <Section title={t.elsewhere}>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[15px] leading-6">
            <li>
              <a href={`mailto:${PROFILE.email}`} className={`${LINK} text-foreground`}>
                {MESSAGES[locale].profile.email} <span className="text-muted-foreground">{PROFILE.email}</span>
              </a>
            </li>
            <li>
              <a href={PROFILE.resume} target="_blank" rel="noopener noreferrer" className={`${LINK} text-foreground`}>
                {MESSAGES[locale].profile.resume} <span className="text-muted-foreground">PDF</span>
              </a>
            </li>
            {PROFILE.links.map((link) => (
              <li key={link.network}>
                <a href={link.href} rel="me noopener noreferrer" target="_blank" className={`${LINK} text-foreground`}>
                  {link.label}{" "}
                  <span className="text-muted-foreground">{link.href.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "")}</span>
                </a>
              </li>
            ))}
          </ul>
        </Section>

        <p className="mt-18 border-t border-white/8 pt-5 font-mono text-xs leading-5 text-muted-foreground">{t.note}</p>
      </div>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-14">
      <h2 className="mb-3 text-xs leading-[1.4] tracking-[0.28em] text-muted-foreground uppercase">{title}</h2>
      {children}
    </section>
  );
}

function Rows({ rows }: { rows: readonly (readonly [label: string, value: React.ReactNode])[] }) {
  return (
    <dl>
      {rows.map(([label, value], index) => (
        <div
          key={index}
          className="grid grid-cols-[minmax(0,8rem)_minmax(0,1fr)] gap-x-5 border-t border-white/8 py-3 sm:grid-cols-[minmax(0,11.25rem)_minmax(0,1fr)] sm:gap-x-6"
        >
          <dt className="font-mono text-xs leading-6 text-muted-foreground">{label}</dt>
          <dd className="text-[15px] leading-6">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
