"use client";

import { ChevronLeft, ChevronRight, type LucideIcon } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";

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

/** How far the row's right edge fades while there is more to scroll to. */
const FADE = "24px";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A job's photos, all one size, in a row that scrolls sideways, with a dot for each photo under it and a
 * button either way. Every stop has one whole photo at the row's left edge, the last one too: the row runs
 * on past it by the width of the rest, so nothing is ever cut on the left. A finger or a trackpad moves it,
 * and the row is theirs to swipe, not the tabs'. The right edge fades while there is more beyond it.
 */
export function JobPhotos({ photos, copy }: { photos: readonly JobPhotoItem[]; copy: JobPhotosCopy }) {
  const track = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  /** The photo a dot or a button sent the row to, while it is on its way: the dots skip the ones it passes. */
  const picking = useRef<number | null>(null);
  const [at, setAt] = useState(0);
  const [more, setMore] = useState(true);

  /** Notes how far the row has scrolled: which photo is at its left edge, and whether there is more. */
  const settle = () => {
    const row = track.current;
    if (!row) return;
    setMore(row.scrollLeft < row.scrollWidth - row.clientWidth - 1);
    const distance = (index: number) => Math.abs((items.current[index]?.offsetLeft ?? Infinity) - row.scrollLeft);
    const index = photos.reduce((best, _, i) => (distance(i) < distance(best) ? i : best), 0);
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

  /** Scrolls exactly to one photo: a step is always one photo, however wide the row. */
  const go = (index: number) => {
    const row = track.current;
    const item = items.current[index];
    if (!row || !item) return;
    if (Math.abs(row.scrollLeft - item.offsetLeft) > 1) {
      picking.current = index;
      row.scrollTo({ left: item.offsetLeft, behavior: reducedMotion() ? "instant" : "smooth" });
    }
    setAt(index);
  };

  // A swipe or a wheel takes over from a dot or a button still on its way.
  const letGo = () => {
    picking.current = null;
  };

  const shots = photos.map((photo) => ({ poster: photo.src, alt: photo.alt, label: photo.label }));
  const last = photos.length - 1;

  return (
    // Sized so the next photo always shows only in part: about 1.3 photos fit on a phone, 1.8 on a wide screen.
    // data-beside-line: the job's line in the timeline runs on until past the photos and their dots.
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
        className={cn(
          // relative: the photos' offsetLeft is measured from the row, the place each one scrolls to.
          "relative snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-lg [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          "[mask-image:linear-gradient(to_right,black_calc(100%-var(--fade)),transparent)]",
          "outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-hot",
        )}
        style={{ "--fade": more ? FADE : "0px" } as CSSProperties}
      >
        {/* The padding after the last photo is the row's width less one photo, so the last can reach the left edge. */}
        <ul className="flex w-max gap-2 pr-[calc(100%-var(--photo-w))]">
          {photos.map((photo, index) => (
            <li
              key={photo.src}
              ref={(item) => {
                items.current[index] = item;
              }}
              className="flex-none snap-start"
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                width={720}
                height={480}
                unoptimized
                className="block h-(--photo-h) w-(--photo-w) rounded-lg bg-[#0b0b0c] object-cover outline-1 -outline-offset-1 outline-white/10"
              />
            </li>
          ))}
        </ul>
      </div>
      {photos.length > 1 && (
        <div className="mt-2.5 flex items-center justify-between gap-3">
          {/* The same dots as a project's pictures on a phone; -ml-1 lines the first up with the photos' edge. */}
          <Dots shots={shots} at={at} label={copy.label} onPick={go} className="-ml-1 justify-start" />
          <div className="flex gap-2">
            <Step icon={ChevronLeft} label={copy.previous} off={at === 0} onClick={() => go(Math.max(0, at - 1))} />
            <Step icon={ChevronRight} label={copy.next} off={at === last} onClick={() => go(Math.min(last, at + 1))} />
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * A round button that moves the row one photo. At an end it dims and does nothing, but stays in the tab
 * order (aria-disabled, not disabled), so focus is not lost when pressing it reaches the end.
 */
function Step({ icon: Icon, label, off, onClick }: { icon: LucideIcon; label: string; off: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={off}
      onClick={onClick}
      className={cn(
        "grid size-9 place-items-center rounded-full bg-white/5 text-foreground ring-1 ring-white/14",
        "transition-[background-color,opacity] duration-160 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hot",
        off ? "cursor-default opacity-35" : "cursor-pointer hover:bg-white/12",
      )}
    >
      <Icon className="size-4" aria-hidden />
    </button>
  );
}
