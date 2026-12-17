"use client";

import { useState } from "react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { BRAND_ICONS } from "./brand-icons";
import { createHoverLabel, HoverLabel, HoverLabelTrigger } from "./hover-label";
import type { SocialLink } from "./profile";

/** The social links as a row of icons. On hover each names itself and its account, in one label for the row. */
export function SocialLinks({ links, label, className }: { links: readonly SocialLink[]; label: string; className?: string }) {
  const [hoverLabel] = useState(createHoverLabel);

  return (
    <nav aria-label={label} className={cn("flex items-center", className)}>
      {links.map(({ network, label: name, account, href }) => {
        const Icon = BRAND_ICONS[network];
        return (
          <HoverLabelTrigger
            key={network}
            handle={hoverLabel}
            payload={{ title: name, detail: account, mono: true }}
            render={
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={name}
                className={buttonVariants({ variant: "quiet", size: "icon-lg" })}
              />
            }
          >
            <Icon className="size-5 lg:size-[19px]" />
          </HoverLabelTrigger>
        );
      })}
      <HoverLabel handle={hoverLabel} />
    </nav>
  );
}
