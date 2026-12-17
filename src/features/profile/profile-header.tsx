import Image from "next/image";

import type { Locale } from "@/features/i18n/locale";
import { MESSAGES } from "@/features/i18n/messages";
import { cn } from "@/lib/utils";

import { ContactLinks } from "./contact-links";
import { HoverLabelProvider } from "./hover-label";
import type { Profile } from "./profile";
import { ResumePreview } from "./resume-preview";
import { SocialLinks } from "./social-links";

/**
 * A column at every width: photo, name and headline, then the résumé and email, then whatever the page
 * adds. Below lg the social links sit at the right end of the name's line, and the résumé
 * and email are two buttons. From lg the end of the name's line is the page's (nameEnd); the links have a
 * row of their own, then come the email and a picture of the résumé's first page.
 * The photo is larger from lg up. The icons, the address and its copy button name themselves on hover.
 */
export function ProfileHeader({
  profile,
  locale,
  corner,
  nameEnd,
  children,
  nameClassName,
}: {
  profile: Profile;
  locale: Locale;
  /** In the top right corner, level with the top of the photo. */
  corner?: React.ReactNode;
  /** From lg at the right end of the name's line. */
  nameEnd?: React.ReactNode;
  /** Shown under the résumé and email. */
  children?: React.ReactNode;
  /** On the name's heading, e.g. to hide it where the page draws it elsewhere. */
  nameClassName?: string;
}) {
  const copy = MESSAGES[locale].profile;

  return (
    <header className="relative flex flex-col gap-4 lg:gap-5">
      {/* One provider for every label here, so moving from the icons to the email row the next label comes at once. */}
      <HoverLabelProvider>
        {corner && <div className="absolute top-0 right-0">{corner}</div>}
        <div className="flex min-w-0 flex-col items-start gap-4 lg:gap-5">
          {/* A plain circle, drawn on the server: nothing here needs the browser. The ring is drawn over the photo. */}
          <span className="relative flex size-20 shrink-0 rounded-full select-none after:absolute after:inset-0 after:rounded-full after:border after:border-white/15 after:mix-blend-lighten lg:size-28">
            {profile.photo ? (
              <Image
                src={profile.photo}
                alt=""
                fill
                sizes="(min-width: 1024px) 112px, 80px"
                loading="eager"
                className="rounded-full object-cover"
              />
            ) : (
              <span className="flex size-full items-center justify-center rounded-full bg-white/10 text-[length:calc(13px*var(--phone-zoom))] font-medium tracking-wide text-foreground">
                {profile.initials}
              </span>
            )}
          </span>
          <div className="flex min-w-0 flex-col gap-1.5 self-stretch">
            {/* The name keeps its place under the photo: the pinned copy below lg is drawn exactly over it. What
                is beside it takes no more height than the name's line (negative margins), so the name stays put. */}
            <div className="flex min-w-0 items-center justify-between gap-3">
              <h1 className={cn("min-w-0 text-[length:calc(22px*var(--phone-zoom))] leading-tight font-medium tracking-[-0.01em] lg:text-xl", nameClassName)}>
                {profile.name[locale]}
              </h1>
              <SocialLinks links={profile.links} label={copy.social} className="-my-1 -mr-2 lg:hidden" />
              {nameEnd && <div className="-my-1.5 hidden lg:block">{nameEnd}</div>}
            </div>
            {/* A line each, so a narrow column never leaves a word alone on a line of its own. */}
            <p className="text-[length:calc(15px*var(--phone-zoom))] leading-snug text-muted-foreground lg:text-[15px]">
              {profile.headline[locale].map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
          </div>
        </div>

        {/* From lg the icons' own row, its 8px top padding taken back (-mt-2) so it sits as close as a line. */}
        <div className="flex flex-col gap-1 lg:-mt-2">
          <SocialLinks links={profile.links} label={copy.social} className="-ml-2 hidden lg:flex" />
          <ContactLinks email={profile.email} resume={profile.resume} copy={copy} />
        </div>
        <ResumePreview
          href={profile.resume}
          src={profile.resumePreview}
          label={copy.openResume}
          note={copy.resumeNote}
          className="hidden lg:block"
        />
        {children}
      </HoverLabelProvider>
    </header>
  );
}
