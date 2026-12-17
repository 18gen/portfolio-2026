import Image from "next/image";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import type { Locale } from "@/features/i18n/locale";
import { MESSAGES } from "@/features/i18n/messages";
import { cn } from "@/lib/utils";

import { BRAND_ICONS } from "./brand-icons";
import type { Profile } from "./profile";

/** A column at every width: photo, name and headline, then the social links. The photo is larger from lg up. */
export function ProfileHeader({
  profile,
  locale,
  trailing,
  children,
  nameClassName,
}: {
  profile: Profile;
  locale: Locale;
  /** At the right end of the social links' row. */
  trailing?: React.ReactNode;
  /** Shown under the social links. */
  children?: React.ReactNode;
  /** On the name's heading, e.g. to hide it where the page draws it elsewhere. */
  nameClassName?: string;
}) {
  return (
    <header className="flex flex-col gap-4 lg:gap-5">
      <div className="flex min-w-0 flex-col items-start gap-4 lg:gap-5">
        <Avatar className="size-20 after:border-white/15 lg:size-28">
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
            <AvatarFallback className="bg-white/10 text-[length:calc(13px*var(--phone-zoom))] font-medium tracking-wide text-foreground">
              {profile.initials}
            </AvatarFallback>
          )}
        </Avatar>
        {/* The name keeps its place under the photo: the pinned copy below lg is drawn exactly over it. */}
        <div className="flex min-w-0 flex-col gap-1.5">
          <h1 className={cn("min-w-0 text-[length:calc(22px*var(--phone-zoom))] leading-tight font-medium tracking-[-0.01em] lg:text-xl", nameClassName)}>{profile.name[locale]}</h1>
          <p className="text-[length:calc(15px*var(--phone-zoom))] leading-snug text-muted-foreground lg:text-[15px]">{profile.headline[locale]}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <nav aria-label={MESSAGES[locale].profile.social} className="-ml-2 flex items-center">
          {profile.links.map(({ network, label, href }) => {
            const Icon = BRAND_ICONS[network];
            return (
              <a
                key={network}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                title={label}
                className={buttonVariants({ variant: "quiet", size: "icon-lg" })}
              >
                <Icon className="size-5 lg:size-[19px]" />
              </a>
            );
          })}
        </nav>
        {trailing}
      </div>
      {children}
    </header>
  );
}
