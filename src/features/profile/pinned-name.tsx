"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

/** The photo (28px) and a 10px gap: how far the name moves over once it sticks. */
const NAME_SHIFT = "group-data-stuck/pin:translate-x-[calc(38px*var(--phone-zoom))]";

/**
 * The name that stays at the top of the window below lg, a black strip as wide as the window (the page
 * places it). Once it sticks, a small photo pops in on its left and the name moves over to make room;
 * both go back when it lets go. Decorative: the profile's own heading carries the name for everyone else.
 * Until it sticks it lies over the profile's name line, whose social links sit at its right end, so it is
 * see-through and lets taps through then; stuck, it is solid black over what scrolls under it.
 */
export function PinnedName({
  name,
  photo,
  initials,
  className,
}: {
  name: string;
  /** The profile photo; its initials are shown without it. */
  photo?: string;
  initials: string;
  className?: string;
}) {
  const strip = useRef<HTMLParagraphElement>(null);

  // Stuck once its top reaches the window's top edge. The window is watched 1px short at the top, so the strip
  // stops being wholly inside it exactly as it sticks; the browser says when, and scrolling runs no code here.
  // Set on the element, so it never re-renders. (Under display: none, from lg up, its box is empty: no matter.)
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) el.toggleAttribute("data-stuck", entry.intersectionRatio < 1 && entry.boundingClientRect.top < 1);
      },
      { rootMargin: "-1px 0px 0px 0px", threshold: 1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <p
      ref={strip}
      aria-hidden
      className={cn(
        // Above the tab row (z-30), so the black the row draws above itself stays under the strip.
        "group/pin sticky top-0 z-35 mx-[calc(-1*var(--page-x))] px-(--page-x) py-2",
        "not-data-stuck:pointer-events-none data-stuck:bg-background",
        // As large as the profile's own name, which it is drawn over.
        "phone-zoom text-[length:calc(22px*var(--phone-zoom))] leading-7 font-medium tracking-[-0.01em]",
        className,
      )}
    >
      <span
        className={cn(
          "pointer-events-none absolute top-2 left-(--page-x) size-7 overflow-hidden rounded-full outline-1 -outline-offset-1 outline-white/15",
          "scale-40 opacity-0 group-data-stuck/pin:scale-100 group-data-stuck/pin:opacity-100",
          "[transition:scale_520ms_var(--ease-pop),opacity_160ms_ease] motion-reduce:transition-none",
        )}
      >
        {photo ? (
          // The profile photo's own sizes, so the browser reuses the file it already has.
          <Image src={photo} alt="" fill sizes="(min-width: 1024px) 112px, 80px" className="object-cover" />
        ) : (
          <span className="flex size-full items-center justify-center bg-white/10 text-[length:calc(11px*var(--phone-zoom))] tracking-wide">
            {initials}
          </span>
        )}
      </span>
      {/* Only as wide as the name: a box as wide as the strip would reach past the window once moved. */}
      <span className={cn("block w-fit [transition:translate_520ms_var(--ease-pop)] motion-reduce:transition-none", NAME_SHIFT)}>
        {name}
      </span>
    </p>
  );
}
