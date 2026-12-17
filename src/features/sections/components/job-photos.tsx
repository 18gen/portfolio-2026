"use client";

import { ChevronLeft, ChevronRight, type LucideIcon } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { Dots } from "./work-gallery";

/** One photo, already in the page's language. */
export interface JobPhotoItem {
  src: string;
  alt: string;
  /** Names its dot: "Show photo 2 of 6". */
  label: string;
}

/** The row's words, in the page's language. */
export interface JobPhotosCopy {
  /** Names the row and its dots: "Photos from GeeseHacks". */
  label: string;
  previous: string;
  next: string;
}

/**
 * How far in from the row's left edge each photo stops, after the first: the one before it peeks in by
 * this less the gap between them (8px), so the row reads as going on to the left too.
 */
const PEEK = 24;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A job's photos, all one size, in a row that scrolls sideways, with a dot for each photo under it. The
 * first photo starts at the row's left edge; each after it stops a little in from there, the one before it
 * showing; the last stops flush with the right edge, where the row ends. A finger or a trackpad moves it,
 * and the row is theirs to swipe, not the tabs'. A dot scrolls to its photo, and the two small arrows at the
 * dots' right move one photo either way.
 */
export function JobPhotos({ photos, copy }: { photos: readonly JobPhotoItem[]; copy: JobPhotosCopy }) {
  const track = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  /** The photo a dot or an arrow sent the row to, while it is on its way: the dots skip the ones it passes. */
  const picking = useRef<number | null>(null);
  const [at, setAt] = useState(0);
  const last = photos.length - 1;

  /** Where the row stops for each photo, as the snapping below puts it: the same numbers, for the dots. */
  const stop = (row: HTMLDivElement, index: number) => {
    const end = row.scrollWidth - row.clientWidth;
    const left = items.current[index]?.offsetLeft;
    if (left === undefined) return Infinity;
    return index === last ? end : Math.min(end, Math.max(0, left - PEEK));
  };

  /** Notes which photo the row has stopped at, or is nearest. */
  const settle = () => {
    const row = track.current;
    // A row in a tab that isn't shown has no width, and every stop would read as 0.
    if (!row || row.clientWidth === 0) return;
    const distance =(index: number) => Math.abs(stop(row, index) - row.scrollLeft);
    // On a tie the later wins: in a row wide enough for the last two photos to share the end, the end is the last's.
    const index = photos.reduce((best, _, i) => (distance(i) <= distance(best) ? i : best), 0);
    if (picking.current !== null) {
      if (index !== picking.current) return;
      picking.current = null;
    }
    setAt(index);
  };

  // The row is measured as it first lays out (the observer reports at once) and whenever its width changes.
  useEffect(() => {
    const row = track.current;
    if (!row) return;
    const observer = new ResizeObserver(() => settle());
    observer.observe(row);
    return () => observer.disconnect();
    // settle reads only refs and the photos' count, which a job's row keeps.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Scrolls exactly to a photo's stop. */
  const go = (index: number) => {
    const row = track.current;
    if (!row) return;
    const left = stop(row, index);
    if (!Number.isFinite(left)) return;
    if (Math.abs(row.scrollLeft - left) > 1) {
      picking.current = index;
      row.scrollTo({ left, behavior: reducedMotion() ? "instant" : "smooth" });
    }
    setAt(index);
  };

  // A swipe or a wheel takes over from a dot's or an arrow's scroll still on its way.
  const letGo = () => {
    picking.current = null;
  };

  const shots = photos.map((photo) => ({ poster: photo.src, alt: photo.alt, label: photo.label }));

  return (
    // Sized so the next photo always shows only in part: about 1.3 photos fit on a phone, 1.8 on a wide screen.
    // data-beside-line: the job's line in the timeline runs on until past the photos and the row under them.
    <div data-beside-line="" className="mt-1.5 [--photo-h:120px] [--photo-w:calc(var(--photo-h)*1.5)] @md:[--photo-h:160px]">
      <div
        ref={track}
        role="region"
        aria-label={copy.label}
        // Arrow keys scroll it once it has focus.
        tabIndex={0}
        data-own-swipe=""
        onScroll={settle}
        onScrollEnd={() => {
          letGo();
          settle();
        }}
        onPointerDown={letGo}
        onWheel={letGo}
        // relative: the photos' offsetLeft is measured from the row. The scroll padding is the peek: a photo's
        // snap-start stops PEEK short of it, but the first, which has nothing before it, stops at 0.
        className="relative snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-lg [scrollbar-width:none] [&::-webkit-scrollbar]:hidden outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-hot"
        style={{ scrollPaddingLeft: PEEK }}
      >
        <ul className="flex w-max gap-2">
          {photos.map((photo, index) => (
            <li
              key={photo.src}
              ref={(item) => {
                items.current[index] = item;
              }}
              // The last lines up with the row's right edge: the end of the row is its stop.
              className="flex-none snap-start last:snap-end"
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                width={720}
                height={480}
                // --photo-w: 180px, and 240px once the timeline is @md (28rem) wide.
                sizes="(min-width: 32rem) 240px, 180px"
                className="block h-(--photo-h) w-(--photo-w) rounded-lg bg-[#0b0b0c] object-cover outline-1 -outline-offset-1 outline-white/10"
              />
            </li>
          ))}
        </ul>
      </div>
      {photos.length > 1 && (
        <div className="mt-0.5 flex items-center justify-between">
          {/* The same dots as a project's pictures on a phone; -ml-1 lines the first up with the photos' edge. */}
          <Dots shots={shots} at={at} label={copy.label} onPick={go} className="-ml-1 justify-start" />
          {/* -mr-2 brings the last chevron in line with the photos' right edge. */}
          <div className="-mr-2 flex">
            <Step icon={ChevronLeft} label={copy.previous} off={at === 0} onClick={() => go(at - 1)} />
            <Step icon={ChevronRight} label={copy.next} off={at === last} onClick={() => go(at + 1)} />
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * A bare chevron, no ring or fill, that moves the row one photo: grey, white under the pointer. At an end it
 * dims and does nothing, but stays in the tab order (aria-disabled, not disabled), so focus is not lost when
 * pressing it reaches the end.
 */
function Step({ icon: Icon, label, off, onClick }: { icon: LucideIcon; label: string; off: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={off}
      onClick={off ? undefined : onClick}
      className={cn(
        "grid size-8 place-items-center rounded-full text-muted-foreground transition-[color,opacity] duration-160",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hot",
        off ? "cursor-default opacity-30" : "cursor-pointer hover:text-foreground",
      )}
    >
      <Icon className="size-4" aria-hidden />
    </button>
  );
}
