import { Newspaper, Route, Shapes } from "lucide-react";

import { AskAi } from "@/features/ai/components/ask-ai";
import { JsonLd } from "@/features/ai/components/json-ld";
import { profileJsonLd } from "@/features/ai/json-ld";
import { LanguageSwitch } from "@/features/i18n/language-switch";
import { localePath, type Locale } from "@/features/i18n/locale";
import { MESSAGES } from "@/features/i18n/messages";
import { PinnedName } from "@/features/profile/pinned-name";
import { PROFILE } from "@/features/profile/profile";
import { ProfileHeader } from "@/features/profile/profile-header";
import { ArticleList } from "@/features/sections/components/article-list";
import { ExperienceList } from "@/features/sections/components/experience-list";
import { SectionTabs } from "@/features/sections/components/section-tabs";
import { WorkList } from "@/features/sections/components/work-list";
import { ARTICLES, EXPERIENCE, WORK } from "@/features/sections/content";
import { cn } from "@/lib/utils";

import { siteUrl } from "./site";

export function HomePage({ locale }: { locale: Locale }) {
  const t = MESSAGES[locale];
  const aiPath = localePath(locale, "/ai");
  // Its menu links to /ai, which links to /llms.txt; crawlers also find both on their own (sitemap, root path).
  // At the right end of a row on both sizes of screen, so its menu opens leftward.
  const askAi = ({ icon }: { icon: boolean }) => (
    <AskAi
      copy={{
        button: t.askAi.button,
        chatgpt: t.askAi.chatgpt,
        claude: t.askAi.claude,
        copied: t.askAi.copied,
        copyFailed: t.askAi.copyFailed,
        open: t.askAi.open,
      }}
      prompt={t.askAi.prompt(siteUrl(aiPath))}
      profileHref={aiPath}
      align="end"
      icon={icon}
    />
  );

  return (
    <main
      className={cn(
        "grid min-h-dvh grid-rows-[auto_1fr]",
        "px-[max(var(--page-x),calc((100%_-_1200px)/2))] pt-[clamp(24px,3vw,40px)] pb-[clamp(24px,2.6vw,36px)]",
        // The profile column: no wider than the résumé button should get, and wide enough for the whole email address.
        "lg:grid-cols-[clamp(256px,21vw,272px)_minmax(0,1fr)] lg:grid-rows-1 lg:gap-x-[clamp(48px,6vw,112px)] lg:pt-(--page-top)",
      )}
    >
      <JsonLd data={profileJsonLd(locale)} />
      {/*
        Below lg the name stays at the top of the window (with the photo popping in beside it) and the tab
        row stops under it. A sticky element cannot leave its parent, so this copy spans the whole grid
        column, drawn exactly over the profile's own name (photo 80px + gap 16px, less its own 8px top
        padding), which is then made invisible. On a phone both are shown larger alike (phone-zoom).
        It reaches both edges of the window in solid black, so iPhone Safari paints its status bar black
        too: Safari never draws sticky content above the window's top edge, and otherwise shows the page
        scrolling behind the clock.
      */}
      <PinnedName
        name={PROFILE.name[locale]}
        photo={PROFILE.photo}
        initials={PROFILE.initials}
        className="col-start-1 row-span-full mt-22 self-start lg:hidden"
      />
      {/* Placed by hand: the name above shares their column, so automatic placement would push them aside. */}
      <aside className="phone-zoom col-start-1 row-start-1 lg:sticky lg:top-(--page-top) lg:self-start">
        <ProfileHeader
          profile={PROFILE}
          locale={locale}
          nameClassName="max-lg:opacity-0"
          // Below lg the languages are in the corner, the tab row's end being Ask AI's; level with the photo's top.
          corner={
            <div className="-mt-1.5 -mr-2 lg:hidden">
              <LanguageSwitch locale={locale} />
            </div>
          }
          // From lg at the end of the name's line, without its icon so it stays quiet there; below lg at the end of the tab row.
          nameEnd={askAi({ icon: false })}
        />
      </aside>
      <SectionTabs
        label={t.sections.label}
        aside={
          <>
            {/* Below lg it sticks with the row, so it stays in reach; its menu opens leftward from the row's end. */}
            <div className="lg:hidden">{askAi({ icon: true })}</div>
            <div className="-mr-2 hidden lg:block">
              <LanguageSwitch locale={locale} />
            </div>
          </>
        }
        className="col-start-1 row-start-2 min-w-0 pt-[clamp(40px,8vw,96px)] lg:col-start-2 lg:row-start-1 lg:pt-0"
        sections={[
          // A route for the path of jobs and schools; shapes for things made. The biography is at /bio for now.
          {
            id: "experience",
            label: t.sections.experience,
            icon: <Route />,
            content: <ExperienceList experience={EXPERIENCE} locale={locale} />,
          },
          { id: "work", label: t.sections.work, icon: <Shapes />, content: <WorkList entries={WORK} locale={locale} /> },
          { id: "articles", label: t.sections.articles, icon: <Newspaper />, content: <ArticleList entries={ARTICLES} locale={locale} /> },
        ]}
      />
    </main>
  );
}
