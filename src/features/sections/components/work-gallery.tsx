"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

import { cn } from "@/lib/utils";

import { STRIP_SIZES } from "../work-pictures";

/** One picture of a project, already in the page's language. */
export interface Shot {
  /** A 16:9 still. The first is the row's thumbnail and the picture that flies. */
  poster: string;
  alt: string;
  /** A silent loop that starts on the poster's frame, played while it is the one shown. */
  video?: string;
  /** Names its button: "Show picture 2 of 6". */
  label: string;
}

interface Choice {
  shots: readonly Shot[];
  /** The one shown. */
  at: number;
  /** Names the group: "Pictures of Dr. Paddle". */
  label: string;
  onPick: (index: number) => void;
  className?: string;
}

/** The arrow keys move along a row of buttons from the one in focus, showing each picture as they reach it. */
function arrows(event: KeyboardEvent<HTMLElement>, { shots, at, onPick }: Choice) {
  const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
  if (step === 0) return;
  event.preventDefault();
  const focused = [...event.currentTarget.children].findIndex((button) => button.contains(document.activeElement));
  const next = Math.min(shots.length - 1, Math.max(0, (focused === -1 ? at : focused) + step));
  onPick(next);
  const button = event.currentTarget.children[next];
  if (button instanceof HTMLElement) button.focus();
}

/** How far (px) the strip's far edge fades out while there is more to scroll to. */
const FADE = 28;

/**
 * On a wide screen: the pictures small, in a row under the open one, the one shown ringed in white. Pressing
 * one shows it. A row longer than the column scrolls sideways, its far edge fading while there is more, and
 * keeps the one shown in view.
 */
export function Filmstrip(choice: Choice) {
  const { shots, at, label, onPick, className } = choice;
  const strip = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);

  useEffect(() => {
    const element = strip.current;
    if (!element) return;
    const measure = () => setMore(element.scrollLeft + element.clientWidth < element.scrollWidth - 1);
    measure();
    // A closed panel has no size; the strip is measured again as it opens.
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    element.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", measure);
    };
  }, []);

  useEffect(() => {
    const element = strip.current;
    const button = element?.children[at];
    if (!element || !(button instanceof HTMLElement)) return;
    const start = button.offsetLeft;
    const end = start + button.offsetWidth;
    const left =
      start < element.scrollLeft
        ? start
        : end > element.scrollLeft + element.clientWidth - FADE
          ? end - element.clientWidth + FADE
          : null;
    if (left === null) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollTo({ left, behavior: calm ? "instant" : "smooth" });
  }, [at]);

  return (
    <div
      ref={strip}
      role="group"
      aria-label={label}
      onKeyDown={(event) => arrows(event, choice)}
      className={cn(
        // The padding leaves room for the ring, which the scrolling would otherwise clip.
        "relative -mx-[3px] flex gap-1.5 overflow-x-auto p-[3px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        more && "[mask-image:linear-gradient(to_right,#000_calc(100%-28px),transparent)]",
        className,
      )}
    >
      {shots.map((shot, index) => (
        <button
          key={shot.poster}
          type="button"
          aria-label={shot.label}
          aria-pressed={index === at}
          onClick={() => onPick(index)}
          className={cn(
            "relative h-8 w-14 flex-none cursor-pointer overflow-hidden rounded-[5px] bg-[#0b0b0c] transition-[opacity,box-shadow] duration-160",
            // 3px out in all, as far as the strip's padding reaches, so the strip does not cut it.
            "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-hot",
            index === at ? "opacity-100 shadow-[0_0_0_1.5px_#fafafa]" : "opacity-50 hover:opacity-85",
          )}
        >
          <Image src={shot.poster} alt="" width={960} height={540} sizes={STRIP_SIZES} className="size-full object-cover" />
          {shot.video && (
            <Play
              aria-hidden
              className="absolute top-1/2 left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 fill-white text-white drop-shadow-[0_0_2px_rgba(0,0,0,0.8)]"
            />
          )}
        </button>
      ))}
    </div>
  );
}

/** On a phone: a dot for each picture under the one shown, which itself swipes sideways. A dot shows its picture. */
export function Dots(choice: Choice) {
  const { shots, at, label, onPick, className } = choice;
  return (
    <div role="group" aria-label={label} onKeyDown={(event) => arrows(event, choice)} className={cn("flex justify-center", className)}>
      {shots.map((shot, index) => (
        <button
          key={shot.poster}
          type="button"
          aria-label={shot.label}
          aria-pressed={index === at}
          onClick={() => onPick(index)}
          className="flex cursor-pointer items-center rounded-sm px-1 py-2.5 focus-visible:outline-2 focus-visible:outline-hot"
        >
          <span
            className={cn(
              "block h-1.5 rounded-full transition-[width,background-color] duration-240 ease-calm motion-reduce:transition-none",
              index === at ? "w-4 bg-foreground" : "w-1.5 bg-white/28",
            )}
          />
        </button>
      ))}
    </div>
  );
}
