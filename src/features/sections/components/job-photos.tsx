"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import { cn } from "@/lib/utils";

/** One photo, already in the page's language. */
export interface JobPhotoItem {
  src: string;
  alt: string;
}

/** How far the row's edges fade where there is more to scroll to. */
const FADE = "24px";

/**
 * A job's photos, all one size, in a row that scrolls sideways. A finger or a trackpad moves it, and the
 * row is theirs to swipe, not the tabs'; with a mouse an arrow shows at either end while it points at the
 * row. An edge with more beyond it fades out, so the row reads as one that goes on.
 */
export function JobPhotos({ photos, label }: { photos: readonly JobPhotoItem[]; label: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [ends, setEnds] = useState({ start: true, end: true });

  const measure = () => {
    const row = track.current;
    if (!row) return;
    const max = row.scrollWidth - row.clientWidth;
    setEnds((last) => {
      const next = { start: row.scrollLeft <= 1, end: row.scrollLeft >= max - 1 };
      return next.start === last.start && next.end === last.end ? last : next;
    });
  };

  // The row is measured as it first lays out (the observer reports at once) and whenever its width changes.
  useEffect(() => {
    const row = track.current;
    if (!row) return;
    const observer = new ResizeObserver(() => measure());
    observer.observe(row);
    return () => observer.disconnect();
  }, []);

  const step = (direction: 1 | -1) => {
    const row = track.current;
    if (!row) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollBy({ left: direction * row.clientWidth * 0.8, behavior: reduced ? "instant" : "smooth" });
  };

  return (
    // Sized so the next photo always shows only in part: about 1.3 photos fit on a phone, 1.8 on a wide screen.
    // data-beside-line: the job's line in the timeline runs on until past the photos.
    <div data-beside-line="" className="group/photos relative mt-1.5 [--photo-h:120px] @md:[--photo-h:160px]">
      <div
        ref={track}
        role="region"
        aria-label={label}
        // Arrow keys scroll it once it has focus; the buttons are for a mouse only.
        tabIndex={0}
        data-own-swipe=""
        onScroll={measure}
        className={cn(
          "snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-lg [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          "[mask-image:linear-gradient(to_right,transparent,black_var(--fade-l),black_calc(100%-var(--fade-r)),transparent)]",
          "outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-hot",
        )}
        style={{ "--fade-l": ends.start ? "0px" : FADE, "--fade-r": ends.end ? "0px" : FADE } as CSSProperties}
      >
        <ul className="flex w-max gap-2">
          {photos.map((photo) => (
            <li key={photo.src} className="flex-none snap-start">
              <Image
                src={photo.src}
                alt={photo.alt}
                width={720}
                height={480}
                unoptimized
                className="block aspect-[3/2] h-(--photo-h) w-auto rounded-lg bg-[#0b0b0c] object-cover outline-1 -outline-offset-1 outline-white/10"
              />
            </li>
          ))}
        </ul>
      </div>
      {(
        [
          [-1, ends.start, "left-1.5", ChevronLeft],
          [1, ends.end, "right-1.5", ChevronRight],
        ] as const
      ).map(([direction, atEnd, side, Icon]) => (
        <button
          key={direction}
          type="button"
          aria-hidden
          tabIndex={-1}
          onClick={() => step(direction)}
          className={cn(
            "absolute top-1/2 hidden size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-black/65 text-foreground ring-1 ring-white/15 backdrop-blur-sm",
            "transition-opacity duration-160 [@media(hover:hover)]:grid",
            atEnd ? "pointer-events-none opacity-0" : "opacity-0 group-hover/photos:opacity-100",
            side,
          )}
        >
          <Icon className="size-4" />
        </button>
      ))}
    </div>
  );
}
