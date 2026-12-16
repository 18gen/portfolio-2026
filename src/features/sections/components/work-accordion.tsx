"use client";

import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

/** One project, already in the page's language. */
export interface WorkItem {
  id: string;
  title: string;
  summary: string;
  meta: string;
  /** A prize it won, shown after the event and year. */
  award?: string;
  tech: readonly string[];
  poster: string;
  /** Describes the poster, or the recording when there is one. */
  alt: string;
  video?: string;
  href?: string;
  /** The words on the link's button, by where it goes. */
  linkLabel: string;
  note?: string;
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Path {
  from: Rect;
  /** Read every frame: the target keeps moving while the panels around it open and close. */
  to: () => Rect;
}

interface Flight extends Path {
  id: string;
  /** Which of the two ghosts carries it: one for the row that opens, one for the row that closes. */
  ghost: 0 | 1;
  radius: readonly [number, number];
  ms: number;
  /** The event line, which flies beside the picture between the title and the top of the description. */
  line: Path | null;
}

/** --ease-calm in globals.css, for the frames drawn in script. */
const CALM = [
  0, 0.035, 0.117, 0.22, 0.328, 0.431, 0.526, 0.61, 0.682, 0.743, 0.794, 0.836, 0.87, 0.898, 0.921, 0.939, 0.954, 0.965,
  0.974, 0.982, 0.987, 0.992, 0.995, 0.998, 1,
];
const OPEN_MS = 700;
const CLOSE_MS = 630;

function calm(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const i = t * (CALM.length - 1);
  const k = Math.floor(i);
  return CALM[k] + (CALM[k + 1] - CALM[k]) * (i - k);
}

function reducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Recordings start once their row is open, muted, and never for people who asked for less motion. */
function playMuted(video: HTMLVideoElement | null) {
  if (!video || reducedMotion()) return;
  video.muted = true;
  // The browser may refuse to autoplay (Low Power Mode, data saver); the poster stays in place then.
  video.play().catch(() => {});
}

const AWARD = "text-hot";

/** The event and year, then any prize in the accent colour: in the row, in the panel, and in flight. */
function MetaLine({ item }: { item: WorkItem }) {
  return (
    <>
      {item.meta}
      {item.award && (
        <>
          {/* A no-break space: the line may break before the dot, never between it and the prize. */}
          {" ·\u00a0"}
          <span className={AWARD}>{item.award}</span>
        </>
      )}
    </>
  );
}

function metaNodes(item: WorkItem): (string | Node)[] {
  if (!item.award) return [item.meta];
  const award = document.createElement("span");
  award.className = AWARD;
  award.textContent = item.award;
  return [`${item.meta} ·\u00a0`, award];
}

/** The panel's text arrives a moment after the picture sets off, rising into place. */
function enters(open: boolean): string {
  return open
    ? "translate-y-0 opacity-100 blur-none [transition:opacity_360ms_ease_120ms,translate_700ms_var(--ease-calm)_120ms,filter_360ms_ease_120ms]"
    : "translate-y-2 opacity-0 blur-[6px] [transition:opacity_140ms_ease,translate_200ms_ease,filter_200ms_ease]";
}

/**
 * Projects as an accordion. A closed row shows a thumbnail and the title, with the event and year under it.
 * Opening it carries the thumbnail into the panel, where it grows into the left half while the
 * description, with the tools, fills the right; the event line flies alongside to the top of the description,
 * and the trigger keeps only the title. Picture and line travel as ghosts over the list, drawn each frame
 * toward wherever their targets are, on a curve that settles without overshoot.
 */
export function WorkAccordion({
  items,
  labels,
}: {
  items: readonly WorkItem[];
  labels: { builtWith: string };
}) {
  const [open, setOpen] = useState<string | null>(null);
  const [flying, setFlying] = useState<ReadonlySet<string>>(() => new Set());

  const root = useRef<HTMLDivElement>(null);
  const thumbs = useRef(new Map<string, HTMLElement>());
  const media = useRef(new Map<string, HTMLElement>());
  /** The event line under each title, and its place at the top of each description. */
  const titleLines = useRef(new Map<string, HTMLElement>());
  const panelLines = useRef(new Map<string, HTMLElement>());
  const ghosts = useRef<[HTMLDivElement | null, HTMLDivElement | null]>([null, null]);
  const lineGhosts = useRef<[HTMLDivElement | null, HTMLDivElement | null]>([null, null]);
  const carrying = useRef<[string | null, string | null]>([null, null]);
  const frames = useRef<number[]>([]);

  useEffect(() => {
    const pending = frames.current;
    return () => pending.forEach((frame) => cancelAnimationFrame(frame));
  }, []);

  // A ghost hides in the same frame as the picture or line it stood in for appears again.
  useLayoutEffect(() => {
    carrying.current.forEach((id, index) => {
      if (id && !flying.has(id)) {
        [ghosts.current[index], lineGhosts.current[index]].forEach((ghost) => {
          if (ghost) ghost.style.opacity = "0";
        });
        carrying.current[index] = null;
      }
    });
  }, [flying]);

  const fly = (flight: Flight) => {
    const ghost = ghosts.current[flight.ghost];
    const item = items.find((entry) => entry.id === flight.id);
    if (!ghost || !item) return;
    ghost.style.backgroundImage = `url("${item.poster}")`;
    carrying.current[flight.ghost] = flight.id;
    const line = flight.line;
    const lineGhost = lineGhosts.current[flight.ghost];
    if (line && lineGhost) lineGhost.replaceChildren(...metaNodes(item));

    // While a panel is still hidden what is in it has no size yet; keep heading for the last known spot.
    let target = flight.from;
    let lineTarget = line?.from;
    const draw = (t: number) => {
      const next = flight.to();
      if (next.w >= 1) target = next;
      const p = calm(t);
      const a = flight.from;
      ghost.style.width = `${a.w + (target.w - a.w) * p}px`;
      ghost.style.height = `${a.h + (target.h - a.h) * p}px`;
      ghost.style.borderRadius = `${flight.radius[0] + (flight.radius[1] - flight.radius[0]) * p}px`;
      ghost.style.transform = `translate(${a.x + (target.x - a.x) * p}px, ${a.y + (target.y - a.y) * p}px)`;
      ghost.style.opacity = "1";
      if (line && lineGhost && lineTarget) {
        const nextLine = line.to();
        if (nextLine.w >= 1) lineTarget = nextLine;
        const b = line.from;
        // Only the width eases; the words wrap to it, so a long line may break mid-flight, never at rest.
        lineGhost.style.width = `${b.w + (lineTarget.w - b.w) * p}px`;
        lineGhost.style.transform = `translate(${b.x + (lineTarget.x - b.x) * p}px, ${b.y + (lineTarget.y - b.y) * p}px)`;
        lineGhost.style.opacity = "1";
      }
    };

    // The clock starts on the first frame; until then the ghost waits where the picture was.
    let start: number | null = null;
    draw(0);
    const step = (now: number) => {
      start ??= now;
      const t = Math.min(1, (now - start) / flight.ms);
      draw(t);
      if (t < 1) {
        frames.current[flight.ghost] = requestAnimationFrame(step);
      } else {
        setFlying((current) => {
          const next = new Set(current);
          next.delete(flight.id);
          return next;
        });
      }
    };
    frames.current[flight.ghost] = requestAnimationFrame(step);
  };

  const change = (value: unknown[]) => {
    const next = typeof value[0] === "string" ? value[0] : null;
    const previous = open;

    frames.current.forEach((frame) => cancelAnimationFrame(frame));
    frames.current = [];
    [...ghosts.current, ...lineGhosts.current].forEach((ghost) => {
      if (ghost) ghost.style.opacity = "0";
    });
    carrying.current = [null, null];

    const box = root.current;
    if (!box || reducedMotion()) {
      setOpen(next);
      setFlying(new Set());
      return;
    }

    const rect = (element: HTMLElement): Rect => {
      const origin = box.getBoundingClientRect();
      const own = element.getBoundingClientRect();
      return { x: own.left - origin.left, y: own.top - origin.top, w: own.width, h: own.height };
    };
    const path = (from: HTMLElement | undefined, to: HTMLElement | undefined): Path | null =>
      from && to ? { from: rect(from), to: () => rect(to) } : null;
    const flights: Flight[] = [];
    const nextThumb = next ? thumbs.current.get(next) : undefined;
    const nextMedia = next ? media.current.get(next) : undefined;
    if (next && nextThumb && nextMedia) {
      const line = path(titleLines.current.get(next), panelLines.current.get(next));
      flights.push({ id: next, ghost: 0, from: rect(nextThumb), to: () => rect(nextMedia), radius: [6, 10], ms: OPEN_MS, line });
    }
    const previousThumb = previous ? thumbs.current.get(previous) : undefined;
    const previousMedia = previous ? media.current.get(previous) : undefined;
    if (previous && previousThumb && previousMedia) {
      const line = path(panelLines.current.get(previous), titleLines.current.get(previous));
      flights.push({ id: previous, ghost: 1, from: rect(previousMedia), to: () => rect(previousThumb), radius: [10, 6], ms: CLOSE_MS, line });
    }

    setOpen(next);
    setFlying(new Set(flights.map((flight) => flight.id)));
    flights.forEach(fly);
  };

  return (
    <div ref={root} className="relative max-w-160 [--thumb:clamp(64px,12vw,96px)]">
      <Accordion value={open ? [open] : []} onValueChange={change} hiddenUntilFound className="border-y border-white/8">
        {items.map((item) => {
          const isOpen = open === item.id;
          const isFlying = flying.has(item.id);
          return (
            <AccordionItem key={item.id} value={item.id} className="border-white/8">
              <AccordionPrimitive.Header className="m-0">
                <AccordionPrimitive.Trigger
                  className={cn(
                    "group/trigger flex min-h-18 w-full cursor-pointer items-center rounded-sm py-[9px] text-left",
                    "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-hot",
                  )}
                >
                  <span
                    className={cn(
                      "flex flex-none overflow-hidden rounded-md transition-[width,margin] ease-calm motion-reduce:transition-none",
                      isOpen ? "mr-0 w-0 duration-700" : "mr-4 w-(--thumb) duration-580",
                    )}
                  >
                    <Image
                      ref={(element) => {
                        if (element) thumbs.current.set(item.id, element);
                        return () => {
                          thumbs.current.delete(item.id);
                        };
                      }}
                      src={item.poster}
                      alt=""
                      width={960}
                      height={540}
                      unoptimized
                      className={cn(
                        "block aspect-video w-(--thumb) max-w-none flex-none rounded-md bg-[#0b0b0c] object-cover outline-1 -outline-offset-1 outline-white/10",
                        isOpen || isFlying ? "opacity-0" : "opacity-82 transition-opacity duration-160 group-hover/trigger:opacity-100",
                      )}
                    />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span
                      className={cn(
                        // Beside the thumbnail on a phone a long Japanese phrase may not fit on one line: break
                        // anywhere, as Safari does, not between whole phrases (Chrome), which could overflow.
                        // wrap-anywhere does the same for a long English word.
                        "text-[17px] leading-6 font-medium [word-break:normal] wrap-anywhere transition-colors duration-160 lg:text-base lg:leading-[22px]",
                        isOpen ? "text-foreground" : "text-[#e4e4e7] group-hover/trigger:text-foreground",
                      )}
                    >
                      {item.title}
                    </span>
                    {/* The event line folds away as it leaves for the description, so the title settles in the middle. */}
                    <span
                      className={cn(
                        "grid transition-[grid-template-rows] ease-calm motion-reduce:transition-none",
                        isOpen ? "grid-rows-[0fr] duration-700" : "grid-rows-[1fr] duration-580",
                      )}
                    >
                      <span className="min-h-0 overflow-hidden">
                        <span
                          ref={(element) => {
                            if (element) titleLines.current.set(item.id, element);
                            return () => {
                              titleLines.current.delete(item.id);
                            };
                          }}
                          className={cn("block font-mono text-[13px] leading-5 text-muted-foreground", (isOpen || isFlying) && "invisible")}
                        >
                          <MetaLine item={item} />
                        </span>
                      </span>
                    </span>
                  </span>
                  <span aria-hidden className="flex w-7 flex-none justify-end text-muted-foreground">
                    <ChevronDown
                      className={cn(
                        "size-4 transition-transform duration-700 ease-calm motion-reduce:transition-none",
                        isOpen && "rotate-180",
                      )}
                    />
                  </span>
                </AccordionPrimitive.Trigger>
              </AccordionPrimitive.Header>

              <AccordionPrimitive.Panel
                className={cn(
                  "h-(--accordion-panel-height) overflow-hidden transition-[height] duration-560 ease-out-quint motion-reduce:transition-none",
                  "data-starting-style:h-0 data-ending-style:h-0 data-ending-style:duration-320 data-ending-style:ease-[cubic-bezier(0.4,0,0.2,1)]",
                )}
              >
                <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] items-start gap-x-7 gap-y-5 pt-1 pb-7.5">
                  <div
                    ref={(element) => {
                      if (element) media.current.set(item.id, element);
                      return () => {
                        media.current.delete(item.id);
                      };
                    }}
                    className={cn(
                      "relative aspect-video overflow-hidden rounded-[10px] bg-[#0b0b0c] outline-1 -outline-offset-1 outline-white/10",
                      isFlying && "opacity-0",
                    )}
                  >
                    <Image src={item.poster} alt={item.alt} fill unoptimized className="object-cover" />
                    {isOpen && !isFlying && item.video && (
                      <video
                        ref={playMuted}
                        src={item.video}
                        poster={item.poster}
                        aria-hidden
                        muted
                        loop
                        playsInline
                        preload="auto"
                        className="absolute inset-0 size-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex min-w-0 flex-col gap-3.5">
                    <p
                      ref={(element) => {
                        if (element) panelLines.current.set(item.id, element);
                        return () => {
                          panelLines.current.delete(item.id);
                        };
                      }}
                      className={cn("font-mono text-[13px] leading-5 text-muted-foreground", (!isOpen || isFlying) && "invisible")}
                    >
                      <MetaLine item={item} />
                    </p>
                    <p className={cn("text-base leading-[26px] text-pretty text-[#d4d4d8] lg:text-[15px] lg:leading-6", enters(isOpen))}>{item.summary}</p>
                    <ul aria-label={labels.builtWith} className={cn("flex flex-wrap gap-1.5", enters(isOpen))}>
                      {item.tech.map((name) => (
                        <li key={name} className="rounded-md bg-white/6 px-2 py-1.5 font-mono text-xs leading-none text-[#d4d4d8]">
                          {name}
                        </li>
                      ))}
                    </ul>
                    {(item.href || item.note) && (
                      <div className={cn("flex flex-col items-start gap-1", enters(isOpen))}>
                        {item.href ? (
                          <a
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={cn(
                              "inline-flex h-9 items-center gap-1.5 rounded-lg bg-white/6 px-3 text-sm font-medium transition-colors hover:bg-white/10",
                              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hot",
                            )}
                          >
                            {item.linkLabel}
                            <ArrowUpRight aria-hidden className="size-3.5" />
                          </a>
                        ) : (
                          <p className="text-[13px] leading-5 text-muted-foreground">{item.note}</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </AccordionPrimitive.Panel>
            </AccordionItem>
          );
        })}
      </Accordion>
      {([0, 1] as const).map((index) => (
        <div
          key={index}
          ref={(element) => {
            ghosts.current[index] = element;
          }}
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 z-10 size-0 bg-[#0b0b0c] bg-cover bg-center opacity-0 will-change-transform"
        />
      ))}
      {([0, 1] as const).map((index) => (
        <div
          key={index}
          ref={(element) => {
            lineGhosts.current[index] = element;
          }}
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 z-10 font-mono text-[13px] leading-5 text-muted-foreground opacity-0 will-change-transform"
        />
      ))}
    </div>
  );
}
