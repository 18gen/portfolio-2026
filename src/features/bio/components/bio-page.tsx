import { ArrowLeft } from "lucide-react";

import { LanguageSwitch } from "@/features/i18n/language-switch";
import { localePath, type Locale } from "@/features/i18n/locale";
import { MESSAGES } from "@/features/i18n/messages";
import { PROFILE } from "@/features/profile/profile";
import { TEXT_LINK } from "@/lib/classes";

import { InteractiveBio } from "./interactive-bio";


/**
 * /bio: the interactive biography on a page of its own while it is being built. Nothing links here and
 * search engines are asked not to list it (see the route's metadata), so the home page stays the facts.
 */
export function BioPage({ locale }: { locale: Locale }) {
  return (
    <main className="px-[clamp(24px,6vw,76px)] pt-10 pb-18">
      <div className="mx-auto max-w-160">
        <nav className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
          <a href={localePath(locale, "/")} className={`${TEXT_LINK} -ml-0.5 inline-flex items-center gap-1.5`}>
            <ArrowLeft aria-hidden className="size-4" />
            {PROFILE.name[locale]}
          </a>
          <LanguageSwitch locale={locale} path="/bio" />
        </nav>
        <div className="mt-18">
          <InteractiveBio copy={MESSAGES[locale].bio} />
        </div>
      </div>
    </main>
  );
}
