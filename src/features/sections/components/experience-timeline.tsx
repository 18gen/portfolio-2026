"use client";

import { ChevronDown } from "lucide-react";
import Image from "next/image";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

import type { LineStyle } from "../timeline";
import { type JobPhotoItem, JobPhotos, type JobPhotosCopy } from "./job-photos";

/** How a row joins the graph: main above and below it, the lines that pass it, and the space after it. */
interface Graph {
  above?: LineStyle;
  below?: LineStyle;
  through: readonly { job: string; lane: number; color: string }[];
  crossings: readonly number[];
  space: number;
  cut: boolean;
}

/** One row of the timeline, already in the page's language. */
export type TimelineItem = Graph & { key: string; date: string } & (
    | {
        kind: "job";
        job: string;
        lane: number;
        color: string;
        /** The month it began, e.g. "2024.05"; date is the month it ended, shown first as the list runs newest first. */
        from: string;
        role: string;
        org: string;
        /** How long, e.g. "3 mo". */
        length: string;
        /** From when to when, for screen readers: the dates on screen are spread over two rows. */
        period: string;
        team?: string;
        tech: readonly string[];
        points: readonly string[];
        logo?: string;
        /** Shown after the points, in a row that scrolls sideways, with a dot for each and two arrows under it. */
        photos?: readonly JobPhotoItem[];
        photosCopy: JobPhotosCopy;
      }
    | { kind: "start"; job: string; lane: number; color: string }
    | { kind: "school"; name: string; detail: string; status: string; planned: boolean; logo?: string }
    | { kind: "birth"; text: string }
  );

const MAIN = "var(--branch-main)";
/** The middle of a lane, from the left edge of the graph: lane 0 is main. */
const laneX = (lane: number) => `calc(var(--lw) * ${lane + 0.5})`;
const FADE = "transition-opacity duration-200 motion-reduce:transition-none";
const MOVE = "duration-560 ease-calm motion-reduce:transition-none";
const TITLE = "text-lg leading-[26px] font-medium tracking-[-0.01em] text-pretty @md:text-[19px] @md:leading-[27px]";
const META = "text-[15px] leading-[22px] text-muted-foreground";
const BODY = "text-base leading-6 text-pretty @md:leading-[26px]";

function vars(values: Record<`--${string}`, string>): CSSProperties {
  return values as CSSProperties;
}

/** A start row's height, and how far down it its point sits: the same on every screen. */
const START_HEIGHT = 32;
const START_NY = 16;
/**
 * How far a job's line runs on past the last thing set beside it, a point's dot or its photos, before it
 * curves back into main: the curve's 8px and a little air.
 */
const LINE_CLEAR = 14;
/** What is left between an open job's words and the next row that has words of its own. */
const AIR = 8;

/** What lies below a job's row, measured from the top of its opened words. */
interface Below {
  /** Space with no words in it: the job's own gap, and the start rows after it, up to the next row that has words. */
  room: number;
  /** Where its line stops being free to run beside the words: its own start, or a later job's start whose curve crosses it. */
  lineEnds: number;
}

/**
 * Start rows have nothing in the words' column, so an open job's words may run down beside them, along the
 * job's own line, rather than push them down: only what does not fit there makes the timeline longer.
 */
function spaceBelow(items: readonly TimelineItem[]): Map<string, Below> {
  const below = new Map<string, Below>();
  items.forEach((item, index) => {
    if (item.kind !== "job") return;
    let room = item.space;
    let lineEnds = Number.POSITIVE_INFINITY;
    for (const next of items.slice(index + 1)) {
      if (next.kind !== "start") break;
      if (next.job === item.job || next.lane > item.lane) lineEnds = Math.min(lineEnds, room + START_NY);
      room += START_HEIGHT + next.space;
    }
    below.set(item.job, { room, lineEnds });
  });
  return below;
}

/** An open job's words, as laid out: how tall they are, and how far down its line must reach beside them. */
interface Measured {
  height: number;
  reach: number;
}

/**
 * Experience as a branch graph on a time scale. main, in blue, runs through the schools; each job is a
 * branch that leaves main where the job began and joins it again where it ended. Opening a job shows
 * its team, its tools and what was done there, then any photos from it. The open job stays bright; pointing at another one
 * lights it too, and the rest step back.
 *
 * Sizes are CSS variables on the list, so the narrow and wide layouts differ only in CSS:
 * --lw is a lane's width, --gw the graph's, --gut the date column's, --tile a logo's, --ny how far
 * down a row its point sits. From @md the dates have a column of their own, left of the graph; narrower,
 * they run across the top of each row instead, so the words under them get the whole width.
 */
export function ExperienceTimeline({
  items,
  lanes,
  labels,
}: {
  items: readonly TimelineItem[];
  /** How many lanes the jobs use beside main. */
  lanes: number;
  labels: { tools: string; done: string };
}) {
  const [open, setOpen] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const id = useId();

  const below = useMemo(() => spaceBelow(items), [items]);
  const panels = useRef(new Map<string, HTMLElement>());
  const [measured, setMeasured] = useState<Record<string, Measured>>({});

  // The words are laid out while closed too, only clipped, so they are measured before they first open.
  useEffect(() => {
    const measure = () => {
      const next: Record<string, Measured> = {};
      for (const [job, panel] of panels.current) {
        const box = panel.getBoundingClientRect();
        // Read on screen, then the tabs' motion undone: a panel sliding in is drawn a little scaled.
        const scale = panel.offsetHeight > 0 && box.height > 0 ? box.height / panel.offsetHeight : 1;
        const beside = [...panel.querySelectorAll("[data-beside-line]")].map(
          (mark) => (mark.getBoundingClientRect().bottom - box.top) / scale,
        );
        next[job] = { height: panel.offsetHeight, reach: beside.length > 0 ? Math.max(...beside) + LINE_CLEAR : 0 };
      }
      setMeasured(next);
    };
    const observer = new ResizeObserver(measure);
    for (const panel of panels.current.values()) observer.observe(panel);
    return () => observer.disconnect();
  }, []);

  /**
   * How far an open job's words run down beside the rows after it: never so far that its line ends before
   * what is set beside it, so a dot never leaves its line and the line shows where the job's photos end.
   */
  const overlap = (job: string): number => {
    const size = measured[job];
    const space = below.get(job);
    if (!size || !space) return 0;
    const free = space.lineEnds + size.height - size.reach;
    return Math.max(0, Math.min(size.height, space.room - AIR, free));
  };

  const focus = hover ?? open;
  const lit = (job: string) => !focus || job === open || job === hover;
  const lineOpacity = (job: string) => (lit(job) ? 1 : 0.35);
  const textOpacity = (job: string) => (lit(job) ? 1 : 0.5);

  // Only a mouse lights a job by pointing; a tap opens it instead.
  const pointing = (job: string) => ({
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType === "mouse") setHover(job);
    },
    onPointerLeave: (event: PointerEvent) => {
      if (event.pointerType === "mouse") setHover((current) => (current === job ? null : current));
    },
  });

  return (
    <div className="@container max-w-160">
      <ol
        className="[--gap:12px] [--gut:52px] [--lw:16px] [--tile:32px] @md:[--gap:14px] @md:[--gut:64px] @md:[--lw:20px] @md:[--tile:40px]"
        style={vars({ "--gw": `calc(var(--lw) * ${lanes + 1})` })}
      >
        {items.map((item) => {
          const graph = (
            <GraphCell item={item} lineOpacity={lineOpacity} />
          );

          if (item.kind === "start") {
            return (
              <li
                key={item.key}
                aria-hidden
                className={ROW}
                style={vars({ "--ny": `${START_NY}px` })}
                {...pointing(item.job)}
              >
                <span className={cn(GUTTER, FADE)} style={{ color: item.color, opacity: textOpacity(item.job) }}>
                  {item.date}
                </span>
                {graph}
                <div style={{ paddingBottom: item.space }}>
                  <div style={{ height: START_HEIGHT }} />
                </div>
              </li>
            );
          }

          if (item.kind === "job") {
            const isOpen = open === item.job;
            const buttonId = `${id}-${item.job}`;
            const panelId = `${buttonId}-panel`;
            return (
              <li key={item.key} className={cn(ROW, NY)} {...pointing(item.job)}>
                <span aria-hidden className={cn(GUTTER, FADE)} style={{ color: item.color, opacity: textOpacity(item.job) }}>
                  {item.date}
                </span>
                {graph}
                {/* Open, it runs down over the empty rows after it (see spaceBelow), above them so they take no pointer. */}
                <div
                  className="relative z-1 min-w-0 transition-[margin-bottom] duration-560 ease-calm motion-reduce:transition-none"
                  style={{ paddingBottom: item.space, marginBottom: isOpen ? -overlap(item.job) : 0 }}
                >
                  <button
                    type="button"
                    id={buttonId}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen((current) => (current === item.job ? null : item.job))}
                    onFocus={(event: FocusEvent<HTMLButtonElement>) => {
                      if (event.currentTarget.matches(":focus-visible")) setHover(item.job);
                    }}
                    onBlur={() => setHover((current) => (current === item.job ? null : current))}
                    className={cn(
                      "block w-full cursor-pointer rounded-md py-2 text-left",
                      "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-hot",
                      FADE,
                    )}
                    style={{ opacity: textOpacity(item.job) }}
                  >
                    <span aria-hidden className={DATES}>
                      <span style={{ color: item.color }}>
                        {item.date} – {item.from}
                        <span className="text-muted-foreground"> · {item.length}</span>
                      </span>
                      <Chevron open={isOpen} />
                    </span>
                    <span className={UNDER_DATES}>
                      {item.logo && <Logo src={item.logo} />}
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className={cn(TITLE, "text-foreground")}>{item.role}</span>
                        <span className={META}>
                          <span className="font-medium" style={{ color: item.color }}>
                            {item.org}
                          </span>
                          <span className="hidden @md:inline"> · {item.length}</span>
                          <span className="sr-only">, {item.period}</span>
                        </span>
                      </span>
                      <Chevron open={isOpen} className="mt-[calc(var(--ny)-16px)] hidden @md:block" />
                    </span>
                  </button>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className={cn(
                      // One column no wider than the row: a strip of photos inside scrolls rather than widening it.
                      "grid grid-cols-[minmax(0,1fr)] motion-reduce:transition-none",
                      isOpen
                        ? "visible grid-rows-[1fr] [transition:grid-template-rows_560ms_var(--ease-calm)]"
                        : "invisible grid-rows-[0fr] [transition:grid-template-rows_560ms_var(--ease-calm),visibility_0s_linear_560ms]",
                    )}
                  >
                    {/* Clipped on three sides only: each point's dot sits out on the job's line, left of the words. */}
                    <div className="min-h-0 [clip-path:inset(0_0_0_-100vw)]">
                      <div
                        ref={(panel) => {
                          if (panel) panels.current.set(item.job, panel);
                          else panels.current.delete(item.job);
                        }}
                        className={cn(
                          "flex flex-col gap-2 pb-3.5 pl-(--indent) motion-reduce:transition-none",
                          isOpen
                            ? "translate-y-0 opacity-100 [transition:opacity_360ms_ease_140ms,translate_560ms_var(--ease-calm)_100ms]"
                            : "translate-y-1.5 opacity-0 [transition:opacity_120ms_ease,translate_160ms_ease]",
                        )}
                        style={vars({ "--indent": item.logo ? "calc(var(--tile) + 12px)" : "0px" })}
                      >
                        {item.team && <p className={cn(BODY, "text-[#c9d1d9]")}>{item.team}</p>}
                        <ul aria-label={labels.tools} className="flex flex-wrap gap-1.5">
                          {item.tech.map((name) => (
                            <li key={name} className="rounded-md bg-white/6 px-2 py-1.5 font-mono text-xs leading-none text-[#d4d4d8]">
                              {name}
                            </li>
                          ))}
                        </ul>
                        <ul aria-label={labels.done}>
                          {item.points.map((text) => (
                            <li key={text} className={cn(BODY, "relative py-2 text-[#e6edf3]")}>
                              <span
                                aria-hidden
                                data-beside-line=""
                                className="absolute top-5 size-3 -translate-y-1/2 rounded-full shadow-[0_0_0_2px_#000] @md:top-[21px]"
                                style={{
                                  left: `calc(${laneX(item.lane)} - var(--gw) - var(--gap) - var(--indent) - 6px)`,
                                  background: item.color,
                                }}
                              />
                              {text}
                            </li>
                          ))}
                        </ul>
                        {item.photos && item.photos.length > 0 && <JobPhotos photos={item.photos} copy={item.photosCopy} />}
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          }

          if (item.kind === "school") {
            return (
              <li key={item.key} className={cn(ROW, NY)}>
                <span className={cn(GUTTER, "text-muted-foreground")}>{item.date}</span>
                {graph}
                <div className="min-w-0 py-2" style={{ paddingBottom: item.space + 8 }}>
                  <p className={cn(DATES, "text-muted-foreground")}>{item.date}</p>
                  <div className={UNDER_DATES}>
                    {item.logo && <Logo src={item.logo} />}
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className={cn(TITLE, "text-foreground")}>{item.name}</span>
                      <span className={META}>
                        {item.detail} · {item.status}
                      </span>
                    </span>
                  </div>
                </div>
              </li>
            );
          }

          return (
            <li key={item.key} className={cn(ROW, NY)}>
              <span className={cn(GUTTER, "text-[#6e7681]")}>{item.date}</span>
              {graph}
              <div className="min-w-0 py-2" style={{ paddingBottom: item.space + 8 }}>
                <p className={cn(DATES, "text-[#6e7681]")}>{item.date}</p>
                <p className={cn(TITLE, "mt-1.5 text-zinc-400 @md:mt-0")}>{item.text}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

const ROW = "grid grid-cols-[var(--gw)_minmax(0,1fr)] gap-x-(--gap) @md:grid-cols-[var(--gut)_var(--gw)_minmax(0,1fr)]";
/**
 * Where a row's point sits, the same on every screen: 8px down, then half of the 18px node. Narrow, that is
 * beside the dates across the top of the row; from @md, the node's top is level with the logo's and the title's.
 */
const NY = "[--ny:17px]";
/** The date column, from @md. */
const GUTTER = "hidden pt-[calc(var(--ny)-10px)] text-right font-mono text-[13px] leading-5 font-medium whitespace-nowrap @md:block";
/** Narrower than @md, the dates run across the top of the row instead. */
const DATES = "flex h-[18px] items-center justify-between gap-3 font-mono text-[13px] leading-[18px] font-medium whitespace-nowrap @md:hidden";
/** What sits under those dates: the logo and the words. */
const UNDER_DATES = "mt-1.5 flex items-start gap-3 @md:mt-0";
const LINE = "absolute w-0 border-l-3";
/** main where it is dotted: 3px dots with 3px between them, as wide as LINE. */
const DOTS =
  "absolute w-[3px] bg-[radial-gradient(circle_closest-side,var(--branch-main)_calc(100%-0.5px),transparent)] bg-size-[3px_6px] bg-repeat-y opacity-75";

function Chevron({ open, className }: { open: boolean; className?: string }) {
  return (
    <ChevronDown aria-hidden className={cn("size-4 flex-none text-[#6e7681] transition-transform", MOVE, open && "rotate-180", className)} />
  );
}

function Logo({ src }: { src: string }) {
  return (
    <span className="flex size-(--tile) flex-none overflow-hidden rounded-[calc(var(--tile)/4)] bg-white">
      <Image src={src} alt="" width={160} height={160} sizes="40px" className="size-full object-cover" />
    </span>
  );
}

/** A round mark centred on a lane, level with the row's point. */
function Dot({ lane, size, className, style }: { lane: number; size: number; className?: string; style?: CSSProperties }) {
  return (
    <span
      className={cn("absolute rounded-full", FADE, className)}
      style={{ left: `calc(${laneX(lane)} - ${size / 2}px)`, top: `calc(var(--ny) - ${size / 2}px)`, width: size, height: size, ...style }}
    />
  );
}

/** The graph beside one row, drawn as boxes: lines are borders, curves are rounded corners. */
function GraphCell({ item, lineOpacity }: { item: TimelineItem; lineOpacity: (job: string) => number }) {
  const marks: ReactNode[] = [];
  // Dotted, main is round dots on a 6px beat instead of a dotted border: a border spaces its dots afresh
  // in each row, so where two rows meet their dots crowd together. These are counted from the edge the
  // rows share, half a gap from it on either side, so the beat runs on unbroken from one row to the next.
  const main = (style: LineStyle, placement: CSSProperties, key: "above" | "below") =>
    marks.push(
      style === "dotted" ? (
        <span
          key={key}
          className={DOTS}
          style={{ left: `calc(${laneX(0)} - 1.5px)`, backgroundPosition: key === "above" ? "top" : "bottom", ...placement }}
        />
      ) : (
        <span key={key} className={LINE} style={{ left: `calc(${laneX(0)} - 1.5px)`, borderColor: MAIN, ...placement }} />
      ),
    );
  if (item.above) main(item.above, { top: 0, height: "var(--ny)" }, "above");
  if (item.below) main(item.below, { top: "var(--ny)", bottom: 0 }, "below");

  for (const line of item.through) {
    marks.push(
      <span
        key={`through-${line.job}`}
        className={cn(LINE, FADE)}
        style={{ left: `calc(${laneX(line.lane)} - 1.5px)`, top: 0, bottom: 0, borderColor: line.color, opacity: lineOpacity(line.job) }}
      />,
    );
  }
  // Where a curve passes over a nearer lane's line, that line stops short on either side of it.
  for (const lane of item.crossings) {
    marks.push(
      <span
        key={`gap-${lane}`}
        className="absolute h-[9px] w-[7px] bg-black"
        style={{ left: `calc(${laneX(lane)} - 3.5px)`, top: "calc(var(--ny) - 4.5px)" }}
      />,
    );
  }

  if (item.kind === "job" || item.kind === "start") {
    const ends = item.kind === "job";
    marks.push(
      <span
        key="curve"
        className={cn("absolute", FADE, ends ? "rounded-tr-[8px] border-t-3 border-r-3" : "rounded-br-[8px] border-r-3 border-b-3")}
        style={{
          left: laneX(0),
          width: `calc(var(--lw) * ${item.lane} + 1.5px)`,
          ...(ends ? { top: "calc(var(--ny) - 1.5px)", bottom: 0 } : { top: 0, height: "calc(var(--ny) + 1.5px)" }),
          borderColor: item.color,
          opacity: lineOpacity(item.job),
        }}
      />,
    );
    marks.push(
      ends ? (
        <Dot
          key="node"
          lane={0}
          size={18}
          className="border-3 shadow-[0_0_0_2px_#000]"
          style={{
            borderColor: item.color,
            background: `radial-gradient(circle, ${item.color} 0 3px, #000 3.5px 6px)`,
            opacity: lineOpacity(item.job),
          }}
        />
      ) : (
        <Dot key="node" lane={0} size={10} className="border-2 bg-black" style={{ borderColor: item.color, opacity: lineOpacity(item.job) }} />
      ),
    );
  }
  if (item.kind === "school") {
    marks.push(
      item.planned ? (
        <Dot key="node" lane={0} size={14} className="border-3 bg-black opacity-80" style={{ borderColor: MAIN }} />
      ) : (
        <Dot key="node" lane={0} size={12} className="shadow-[0_0_0_2px_#000]" style={{ background: MAIN }} />
      ),
    );
  }
  if (item.kind === "birth") {
    marks.push(<Dot key="node" lane={0} size={12} className="border-3 bg-black opacity-70" style={{ borderColor: MAIN }} />);
  }
  // A gap cut short: the months are not to scale here.
  if (item.cut) {
    marks.push(
      <span
        key="cut"
        className="absolute w-4 bg-black text-center font-mono text-[13px] leading-[18px] font-medium text-[#6b6b72]"
        style={{ left: `calc(${laneX(0)} - 8px)`, bottom: item.space / 2 - 9 }}
      >
        ≈
      </span>,
    );
  }

  return (
    <span aria-hidden className="relative block">
      {marks}
    </span>
  );
}
