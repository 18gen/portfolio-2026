"use client";

import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import Image from "next/image";
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

import { queueLoops, useLoops, wantLoop } from "../loops";
import { usePanelActive } from "../panel-active";
import { backgroundOf, PANEL_SIZES, panelPicture, THUMB_SIZES, warmPanelPicture } from "../work-pictures";
import { Dots, Filmstrip, type Shot } from "./work-gallery";

/** One project, already in the page's language. */
export interface WorkItem {
  id: string;
  title: string;
  summary: string;
  /** The event, the course or the team: the year heads its group. */
  meta: string;
  /** A prize it won there, shown after the event. */
  award?: string;
  /** A prize it won later, elsewhere, on a line of its own once the row is open. */
  alsoWon?: string;
  tech: readonly string[];
  /** At least one: the first is the thumbnail, and the rest follow it once the row is open. */
  shots: readonly Shot[];
  /** Names the strip of pictures: "Pictures of Dr. Paddle". */
  picturesLabel: string;
  href?: string;
  /** The words on the link's button, by where it goes. */
  linkLabel: string;
  note?: string;
}

/** One year's projects, under a heading with the year and how many there are. */
export interface WorkGroup {
  year: number;
  /** "3 projects". */
  count: string;
  items: readonly WorkItem[];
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
  /** The picture it carries, as a CSS background of a file already shown: the thumbnail as a row opens, the one shown as it closes. */
  picture: string;
  /** As a row opens, its first picture as the open row shows it, laid over the thumbnail as soon as it has loaded. */
  sharp: string | null;
  /** The first picture, which fades in over the one shown as a row closes on another, to land as its thumbnail. */
  fadeTo: string | null;
  /** Which of the two ghosts carries it: one for the row that opens, one for the row that closes. */
  ghost: 0 | 1;
  radius: readonly [number, number];
  /**
   * How opaque the ghost is as it sets off, and where it lands, read each frame. A thumbnail rests dimmed and
   * brightens under the pointer; the open picture is never dimmed.
   */
  fade: { from: number; to: () => number };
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

/** How opaque an element is drawn, by its own style. */
function opacityOf(element: HTMLElement): number {
  const value = Number.parseFloat(getComputedStyle(element).opacity);
  return Number.isNaN(value) ? 1 : value;
}

function reducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** The file an <img> shows, once the browser has chosen one from its sizes. */
function fileOf(element: Element | null | undefined): string | undefined {
  return element instanceof HTMLImageElement && element.currentSrc ? element.currentSrc : undefined;
}

/** Recordings start once their row is open, muted, and never for people who asked for less motion. */
function playMuted(video: HTMLVideoElement | null) {
  if (!video) return;
  // Until its first frame, the picture under it stands in: the file that picture already loaded, not another.
  const still = fileOf(video.previousElementSibling);
  if (still) video.poster = still;
  if (reducedMotion()) return;
  video.muted = true;
  // The browser may refuse to autoplay (Low Power Mode, data saver); the poster stays in place then.
  video.play().catch(() => {});
}

const AWARD = "text-hot";

/** The event, then any prize in the accent colour: in the row, in the panel, and in flight. */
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
 * Projects as an accordion, under their years. A closed row shows a thumbnail and the title, with the event
 * and any prize under it.
 * Opening it carries the thumbnail into the panel, where it grows into the left half while the
 * description, with the tools, fills the right; the event line flies alongside to the top of the description,
 * and the trigger keeps only the title. Picture and line travel as ghosts over the list, drawn each frame
 * toward wherever their targets are, on a curve that settles without overshoot.
 */
export function WorkAccordion({
  groups,
  labels,
}: {
  groups: readonly WorkGroup[];
  labels: { builtWith: string };
}) {
  const items = useMemo(() => groups.flatMap((group) => group.items), [groups]);
  const [open, setOpen] = useState<string | null>(null);
  const [flying, setFlying] = useState<ReadonlySet<string>>(() => new Set());
  /** Which picture each project shows; a project opens on its first. */
  const [shown, setShown] = useState<Readonly<Record<string, number>>>({});

  const root = useRef<HTMLDivElement>(null);
  const thumbs = useRef(new Map<string, HTMLElement>());
  const media = useRef(new Map<string, HTMLElement>());
  /** The row of pictures inside each media box, which scrolls sideways when there are several. */
  const tracks = useRef(new Map<string, HTMLElement>());
  /**
   * A picture pressed in the strip or the dots, until the pictures have scrolled to it: the ones passed on
   * the way do not count as shown. A finger or a wheel on the pictures lets go of it.
   */
  const picking = useRef(new Map<string, number>());
  /** The event line under each title, and its place at the top of each description. */
  const titleLines = useRef(new Map<string, HTMLElement>());
  const panelLines = useRef(new Map<string, HTMLElement>());
  const ghosts = useRef<[HTMLDivElement | null, HTMLDivElement | null]>([null, null]);
  /** In each ghost, the first picture, fading in as a row that showed another closes. */
  const landings = useRef<[HTMLDivElement | null, HTMLDivElement | null]>([null, null]);
  const lineGhosts = useRef<[HTMLDivElement | null, HTMLDivElement | null]>([null, null]);
  const carrying = useRef<[string | null, string | null]>([null, null]);
  const frames = useRef<number[]>([]);

  useEffect(() => {
    const pending = frames.current;
    return () => pending.forEach((frame) => cancelAnimationFrame(frame));
  }, []);

  const loops = useLoops();
  const active = usePanelActive();
  const [seen, setSeen] = useState(false);
  if (active && !seen) setSeen(true);

  // Once the list has been shown, on a computer its loops load one at a time from the top, ready before their rows open.
  useEffect(() => {
    if (!seen) return;
    return queueLoops(items.flatMap((item) => item.shots.flatMap((shot) => (shot.video ? [shot.video] : []))));
  }, [seen, items]);

  // The loop of the picture shown in the open row is wanted now, ahead of the rest.
  const wanted = (() => {
    const item = open ? items.find((entry) => entry.id === open) : undefined;
    return item?.shots[Math.min(shown[item.id] ?? 0, item.shots.length - 1)].video;
  })();
  useEffect(() => {
    wantLoop(wanted);
  }, [wanted]);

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

  // A project opens on its first picture, wherever it was left.
  useLayoutEffect(() => {
    const track = open ? tracks.current.get(open) : undefined;
    if (track && track.scrollLeft !== 0) track.scrollLeft = 0;
  }, [open]);

  const show = (id: string, index: number) =>
    setShown((current) => (current[id] === index ? current : { ...current, [id]: index }));

  /** Scrolls a project's pictures to one, as its thumbnail or its dot is pressed. */
  const pick = (id: string, index: number) => {
    const track = tracks.current.get(id);
    if (track) {
      const left = index * track.clientWidth;
      if (Math.abs(track.scrollLeft - left) > 1) {
        picking.current.set(id, index);
        track.scrollTo({ left, behavior: reducedMotion() ? "instant" : "smooth" });
      }
    }
    show(id, index);
  };

  /** The picture that a swipe, or a pressed thumbnail, has brought into place. */
  const settle = (id: string) => {
    const track = tracks.current.get(id);
    if (!track || track.clientWidth === 0) return;
    const index = Math.round(track.scrollLeft / track.clientWidth);
    const pressed = picking.current.get(id);
    if (pressed !== undefined) {
      if (index !== pressed) return;
      picking.current.delete(id);
    }
    show(id, index);
  };

  const letGo = (id: string) => {
    picking.current.delete(id);
  };

  const fly = (flight: Flight) => {
    const ghost = ghosts.current[flight.ghost];
    const item = items.find((entry) => entry.id === flight.id);
    if (!ghost || !item) return;
    ghost.style.backgroundImage = flight.picture;
    ghost.querySelector("img")?.remove();
    if (flight.sharp) {
      const sharp = panelPicture(flight.sharp);
      sharp.className = "absolute inset-0 size-full rounded-[inherit] object-cover";
      ghost.prepend(sharp);
    }
    const landing = landings.current[flight.ghost];
    if (landing) landing.style.backgroundImage = flight.fadeTo ?? "none";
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
      ghost.style.opacity = String(flight.fade.from + (flight.fade.to() - flight.fade.from) * p);
      if (landing) landing.style.opacity = flight.fadeTo ? String(p) : "0";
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

    const opening = next ? items.find((entry) => entry.id === next) : undefined;
    if (next && opening) {
      show(next, 0);
      picking.current.delete(next);
      // Its other pictures load now, so that each is there as it scrolls into view.
      for (const shot of opening.shots.slice(1)) warmPanelPicture(shot.poster);
    }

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
    if (opening && nextThumb && nextMedia) {
      const line = path(titleLines.current.get(opening.id), panelLines.current.get(opening.id));
      flights.push({
        id: opening.id,
        ghost: 0,
        picture: backgroundOf(fileOf(nextThumb)),
        sharp: opening.shots[0].poster,
        fadeTo: null,
        from: rect(nextThumb),
        to: () => rect(nextMedia),
        radius: [6, 10],
        fade: { from: opacityOf(nextThumb), to: () => 1 },
        ms: OPEN_MS,
        line,
      });
    }
    const previousThumb = previous ? thumbs.current.get(previous) : undefined;
    const previousMedia = previous ? media.current.get(previous) : undefined;
    const closing = previous ? items.find((entry) => entry.id === previous) : undefined;
    if (closing && previousThumb && previousMedia) {
      const line = path(panelLines.current.get(closing.id), titleLines.current.get(closing.id));
      const at = Math.min(shown[closing.id] ?? 0, closing.shots.length - 1);
      flights.push({
        id: closing.id,
        ghost: 1,
        picture: backgroundOf(fileOf(tracks.current.get(closing.id)?.querySelectorAll("img")[at]), fileOf(previousThumb)),
        sharp: null,
        fadeTo: at > 0 ? backgroundOf(fileOf(previousThumb)) : null,
        from: rect(previousMedia),
        to: () => rect(previousThumb),
        radius: [10, 6],
        fade: { from: 1, to: () => opacityOf(previousThumb) },
        ms: CLOSE_MS,
        line,
      });
    }

    setOpen(next);
    setFlying(new Set(flights.map((flight) => flight.id)));
    flights.forEach(fly);
  };

  return (
    <div ref={root} className="@container relative max-w-160 [--thumb:clamp(64px,12vw,96px)]">
      <Accordion value={open ? [open] : []} onValueChange={change} hiddenUntilFound className="border-b border-white/8">
        {groups.map((group, index) => (
          <Fragment key={group.year}>
            {/* Under the name (h1), over the projects (h3, each row's header). */}
            <div
              className={cn(
                "flex items-baseline justify-between gap-4 border-b border-white/8 pb-2.5 font-mono leading-5",
                index > 0 && "pt-7",
              )}
            >
              <h2 className="text-[13px] font-medium text-foreground">{group.year}</h2>
              <span className="text-xs text-muted-foreground">{group.count}</span>
            </div>
            {group.items.map((item) => {
              const isOpen = open === item.id;
              const isFlying = flying.has(item.id);
              const many = item.shots.length > 1;
              const at = Math.min(shown[item.id] ?? 0, item.shots.length - 1);
              return (
                <AccordionItem key={item.id} value={item.id} className="border-white/8">
                  <AccordionPrimitive.Header className="m-0">
                    <AccordionPrimitive.Trigger
                      // The open picture starts loading as a mouse points at the row or the row is focused. Not
                      // as a finger lands on it: that may only be a scroll through the list.
                      onPointerEnter={(event) => {
                        if (event.pointerType === "mouse") warmPanelPicture(item.shots[0].poster);
                      }}
                      onFocus={() => warmPanelPicture(item.shots[0].poster)}
                      className={cn(
                        "group/trigger flex min-h-18 w-full cursor-pointer items-center rounded-sm py-[9px] text-left",
                        "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-hot",
                      )}
                    >
                      {/*
                       * While the picture is away, open or in flight, this box hides it, at once both ways. The picture
                       * keeps its own opacity, dimmed at rest and full under the pointer, so as the ghost lands on it
                       * nothing fades in: the ghost has dimmed to match on the way.
                       */}
                      <span
                        className={cn(
                          "flex flex-none overflow-hidden rounded-md transition-[width,margin] ease-calm motion-reduce:transition-none",
                          isOpen ? "mr-0 w-0 duration-700" : "mr-4 w-(--thumb) duration-580",
                          (isOpen || isFlying) && "opacity-0",
                        )}
                      >
                        <Image
                          ref={(element) => {
                            if (element) thumbs.current.set(item.id, element);
                            return () => {
                              thumbs.current.delete(item.id);
                            };
                          }}
                          src={item.shots[0].poster}
                          alt=""
                          width={960}
                          height={540}
                          sizes={THUMB_SIZES}
                          className={cn(
                            "block aspect-video w-(--thumb) max-w-none flex-none rounded-md bg-[#0b0b0c] object-cover outline-1 -outline-offset-1 outline-white/10",
                            "opacity-82 transition-opacity duration-160 group-hover/trigger:opacity-100",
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
                      // The panel clips while its height moves. It reaches 4px past the column on each side, the
                      // contents staying where they were, so the ring round the first small picture is not cut.
                      "-mx-1 h-(--accordion-panel-height) overflow-hidden px-1 transition-[height] duration-560 ease-out-quint motion-reduce:transition-none",
                      "data-starting-style:h-0 data-ending-style:h-0 data-ending-style:duration-320 data-ending-style:ease-[cubic-bezier(0.4,0,0.2,1)]",
                    )}
                  >
                    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] items-start gap-x-7 gap-y-5 pt-1 pb-7.5">
                      <div className="flex min-w-0 flex-col">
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
                          {/* Several pictures sit side by side and scroll; a swipe here is theirs, not the tabs'. */}
                          <div
                            ref={(element) => {
                              if (element) tracks.current.set(item.id, element);
                              return () => {
                                tracks.current.delete(item.id);
                              };
                            }}
                            data-own-swipe={many ? "" : undefined}
                            onScroll={many ? () => settle(item.id) : undefined}
                            onScrollEnd={
                              many
                                ? () => {
                                    letGo(item.id);
                                    settle(item.id);
                                  }
                                : undefined
                            }
                            onPointerDown={many ? () => letGo(item.id) : undefined}
                            onWheel={many ? () => letGo(item.id) : undefined}
                            className={cn(
                              "absolute inset-0 flex",
                              many
                                ? "snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                                : "overflow-hidden",
                            )}
                          >
                            {item.shots.map((shot, index) => (
                              <div key={shot.poster} className="relative h-full w-full flex-none snap-start snap-always">
                                <Image src={shot.poster} alt={shot.alt} fill sizes={PANEL_SIZES} className="object-cover" />
                                {/* Until its loop is in memory, the poster (the loop's first frame) stands in for it. */}
                                {isOpen && !isFlying && index === at && shot.video && loops.has(shot.video) && (
                                  <video
                                    ref={playMuted}
                                    src={loops.get(shot.video)}
                                    aria-hidden
                                    muted
                                    loop
                                    playsInline
                                    preload="auto"
                                    className="absolute inset-0 size-full object-cover"
                                  />
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                        {many && (
                          <>
                            <Filmstrip
                              shots={item.shots}
                              at={at}
                              label={item.picturesLabel}
                              onPick={(index) => pick(item.id, index)}
                              // The panel is two columns from 588px on (two of 280 and the 28 between): the strip
                              // there, the dots below it, where the picture takes the whole width.
                              className={cn("mt-[5px] hidden @min-[588px]:flex", enters(isOpen))}
                            />
                            <Dots
                              shots={item.shots}
                              at={at}
                              label={item.picturesLabel}
                              onPick={(index) => pick(item.id, index)}
                              className={cn("mt-0.5 flex @min-[588px]:hidden", enters(isOpen))}
                            />
                          </>
                        )}
                      </div>
                      <div className="flex min-w-0 flex-col gap-3.5">
                        <div className="flex flex-col font-mono text-[13px] leading-5">
                          <p
                            ref={(element) => {
                              if (element) panelLines.current.set(item.id, element);
                              return () => {
                                panelLines.current.delete(item.id);
                              };
                            }}
                            className={cn("text-muted-foreground", (!isOpen || isFlying) && "invisible")}
                          >
                            <MetaLine item={item} />
                          </p>
                          {/* Not in the row: it arrives with the description, under the line that flew in, its lines even. */}
                          {item.alsoWon && <p className={cn(AWARD, "text-balance", enters(isOpen))}>{item.alsoWon}</p>}
                        </div>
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
          </Fragment>
        ))}
      </Accordion>
      {([0, 1] as const).map((index) => (
        <div
          key={index}
          ref={(element) => {
            ghosts.current[index] = element;
          }}
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 z-10 size-0 bg-[#0b0b0c] bg-cover bg-center opacity-0 will-change-transform"
        >
          <div
            ref={(element) => {
              landings.current[index] = element;
            }}
            className="absolute inset-0 rounded-[inherit] bg-cover bg-center opacity-0"
          />
        </div>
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
