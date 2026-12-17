"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

import { PanelActive } from "../panel-active";
import { SETTLE_EASE } from "../swipe";
import { rowAt, type TabSizes } from "../tab-row";
import { usePanelSwipe } from "../use-panel-swipe";

export interface Section {
  id: string;
  label: string;
  /** Shown only on a phone: alone while the tab is not selected, with the label opening beside it when it is. */
  icon: ReactNode;
  content: ReactNode;
}

/**
 * The box of a tab, of its dark copy inside the pill and of its measuring copy, so all three line up.
 * No padding: the icon's margins make the square, and the label carries its own right padding.
 */
const TAB_BOX = "flex h-9 flex-none items-center text-[length:calc(15px*var(--phone-zoom))] font-medium whitespace-nowrap lg:h-[34px]";

/**
 * The tabs open and close, and the pill and ghost move, on this one curve and length, so the pill and the
 * tab it lands on keep the same edges, and a label's right edge rides its tab's. When a swipe lets go they
 * finish on the panels' time and curve instead (--tab-time, --tab-ease).
 */
const TAB_MOTION = "duration-[var(--tab-time,380ms)] ease-[var(--tab-ease,var(--ease-tab))] motion-reduce:transition-none";

/** Under the stuck tab row, a black band this tall opens above the fade, so the panels keep their distance. */
const BAND_MAX = 12;

/**
 * From lg, where the profile is beside the tabs: the panels' box, and the row's, reach half the gap between
 * the columns out on each side, their contents kept in place by as much padding. The panels clip there
 * (overflow-x: clip), so one swiped sideways never passes over the profile, while a focus ring or a hover
 * that reaches a little past them is still whole; and the row's black, its band and its fade cover them that
 * far out too, as below lg they cover the page's side margins.
 */
const WIDE_BLEED = "lg:-mx-[calc(var(--column-gap)/2)] lg:px-[calc(var(--column-gap)/2)]";

/** How far the panels have slid under the tab row: 0 at rest, where they begin one gap below it. */
function depthUnder(bar: HTMLElement, panels: HTMLElement, gap: number): number {
  return bar.getBoundingClientRect().bottom + gap - panels.getBoundingClientRect().top;
}

interface Ghost {
  /** The tab under the pointer. */
  index: number;
  shown: boolean;
  /** False when the ghost appears, so it fades in where the pointer is instead of sliding from its last spot. */
  slides: boolean;
}

/**
 * What a tab shows. From sm, where there is room, its label alone, as the tabs always were. Narrower, as on
 * a phone, an icon before it, and a tab that is not selected shows its icon alone, in a square. There, as
 * in X's tabs, the label comes out from behind the icon as the tab widens and goes back under it as it
 * narrows: it sits at the right of a box that opens to its width (--label-N, measured by placeMarks), so
 * its end shows first. The box reaches 12px back under the icon and fades in over that stretch, so
 * the letters melt into the icon instead of being cut off; at rest the stretch is empty. The label
 * brightens on the way out and dims on the way back.
 * How open a tab is (--opened, 0 to 1) and how much of its label shows (--shown) are its own unless a swipe
 * is dragging the row: then the row sets them for every tab (--scrub-o-N, --scrub-w-N). A `still` face, one
 * that is measured, keeps its own.
 */
function TabFace({
  icon,
  label,
  index,
  selected,
  still = false,
}: {
  icon: ReactNode;
  label: string;
  index: number;
  selected: boolean;
  still?: boolean;
}) {
  const opened = selected ? "1" : "0";
  const shown = selected ? "var(--open)" : "0px";
  const share = { "--opened": still ? opened : `var(--scrub-o-${index}, ${opened})` } as CSSProperties;
  return (
    <>
      {/* Alone, 16px between margins as tall as the row: a square. Beside its label, a 6px gap to it instead. */}
      <span
        className={cn(
          "mr-[calc(var(--spacing)*(2.5_-_var(--opened)))] ml-2.5 flex flex-none transition-[margin] sm:hidden [&_svg]:size-4",
          TAB_MOTION,
        )}
        style={share}
      >
        {icon}
      </span>
      {/* A width in pixels, not a 0fr to 1fr column: those widen on the square of the curve, behind the pill.
          On a phone the faded stretch is 12px of padding outside that width, pulled back by as much (-ml-3),
          so the tab is as wide as without it. */}
      <span
        className={cn(
          "flex w-(--open) flex-none justify-end overflow-hidden transition-[width] max-sm:w-(--shown)",
          "max-sm:-ml-3 max-sm:box-content max-sm:pl-3 max-sm:[mask-image:linear-gradient(to_right,transparent,#000_calc(var(--spacing)*3))]",
          TAB_MOTION,
        )}
        style={
          {
            ...share,
            "--open": `var(--label-${index}, max-content)`,
            "--shown": still ? shown : `var(--scrub-w-${index}, ${shown})`,
          } as CSSProperties
        }
      >
        <span
          data-label
          className={cn(
            "w-max flex-none pr-3 motion-reduce:transition-none max-sm:opacity-(--opened) sm:px-[15px]",
            selected ? "[transition:opacity_220ms_ease]" : "[transition:opacity_300ms_ease]",
          )}
        >
          {label}
        </span>
      </span>
    </>
  );
}

/** Each tab's width closed and open, and its label's, from the copy of the row holding both of each (in pairs). */
function measureSizes(list: HTMLElement, sizes: HTMLElement): TabSizes {
  const boxes = Array.from(sizes.children);
  const width = (box: Element | undefined | null) => box?.getBoundingClientRect().width ?? 0;
  const pairs = boxes.filter((_, at) => at % 2 === 0).map((closed, tab) => ({ closed, open: boxes[tab * 2 + 1] }));
  return {
    closed: pairs.map((pair) => width(pair.closed)),
    open: pairs.map((pair) => width(pair.open)),
    label: pairs.map((pair) => width(pair.open?.querySelector("[data-label]"))),
    gap: Number.parseFloat(getComputedStyle(list).columnGap) || 0,
  };
}

/**
 * Sets where the pill and the ghost are headed: the places their tabs will have once settled, read from
 * the measuring copy, which is laid out at once with no transitions. The pill's clip and the ghost then
 * move there on the same curve as the tabs. Base UI's own measure of the active tab cannot steer them:
 * it follows the tab while it is still widening, and would restart the pill's transition every frame.
 */
function placeMarks(list: HTMLElement, settled: HTMLElement, ghost: HTMLElement | null) {
  // Each label's full width first: the settled selected tab is as wide as its own.
  settled.querySelectorAll("[data-label]").forEach((label, index) => {
    list.style.setProperty(`--label-${index}`, `${label.getBoundingClientRect().width}px`);
  });
  const tabs = Array.from(settled.children);
  const origin = settled.getBoundingClientRect().left;
  const place = (name: string, index: number) => {
    const rect = tabs[index]?.getBoundingClientRect();
    if (!rect) return;
    list.style.setProperty(`--${name}-left`, `${rect.left - origin}px`);
    list.style.setProperty(`--${name}-width`, `${rect.width}px`);
  };
  place("pill", tabs.findIndex((tab) => tab.hasAttribute("data-selected")));
  const hovered = Number(ghost?.dataset.index);
  if (Number.isInteger(hovered)) place("ghost", hovered);
}

/**
 * Sections as tabs, the selected one a white pill. From sm each tab is its label. On a phone each has an
 * icon too, a tab that is not selected shows only its icon, and as the pill moves the new tab's label
 * slides out of its icon and the old one's slides back in, melting into it at a soft edge. All of it
 * moves in 380ms on one curve; the labels the pill covers turn black because a dark copy of the row
 * moves inside it.
 * A faint ghost follows the pointer.
 * Every panel is rendered on the server and kept mounted, so their text is in the page's HTML.
 * The tab row sticks at --tabs-top as the page scrolls (under the name strip below lg); the panels pass
 * under it and fade out. On a touch screen the panels can also be swiped sideways to the next tab, side by
 * side like pages, and the tab row follows the finger as they move: the pill as far along, each label as
 * far open (rowAt).
 * On a phone the row is shown larger like the profile above it (phone-zoom); the panels are not.
 */
export function SectionTabs({
  sections,
  label,
  aside,
  className,
}: {
  sections: readonly Section[];
  label: string;
  /** Shown at the right end of the tab row. */
  aside?: ReactNode;
  className?: string;
}) {
  const [value, setValue] = useState(sections[0]?.id);
  const [ghost, setGhost] = useState<Ghost | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const panels = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const settled = useRef<HTMLSpanElement>(null);
  const sizes = useRef<HTMLSpanElement>(null);
  const ghostMark = useRef<HTMLSpanElement>(null);
  /** The row's sizes while a swipe drags it, measured as it begins. */
  const scrub = useRef<TabSizes | null>(null);
  const ownMotion = useRef(0);
  /** The gap between the tab row and the panels, which changes only with the window's width. */
  const gap = useRef(0);

  const depth = () => (bar.current && panels.current ? depthUnder(bar.current, panels.current, gap.current) : 0);

  // Past the top of the panels, a new tab would open part-way down (or on blank space if it is
  // shorter): bring its start back up under the stuck tab row.
  const showPanelStart = () => {
    const under = depth();
    if (under > 0.5) window.scrollBy({ top: -under, behavior: "instant" });
  };

  const select = (next: string) => {
    // A ghost under the tab that opens grows with it rather than jumping to its full width.
    setGhost((last) => last && { ...last, slides: true });
    setValue(next);
  };

  // Before the first paint after a change, so the pill and the ghost set off in the same frame as the tabs.
  useLayoutEffect(() => {
    if (list.current && settled.current) placeMarks(list.current, settled.current, ghostMark.current);
  }, [value, ghost?.index]);

  // Fonts arriving or the window crossing a breakpoint resize the labels and the settled tabs: follow them.
  useEffect(() => {
    const copy = settled.current;
    if (!copy || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      if (list.current) placeMarks(list.current, copy, ghostMark.current);
    });
    for (const tab of copy.children) observer.observe(tab);
    for (const label of copy.querySelectorAll("[data-label]")) observer.observe(label);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => window.clearTimeout(ownMotion.current), []);

  // The row as far along as the panels a swipe is dragging, its transitions off meanwhile (data-scrub).
  const followSwipe = (position: number) => {
    const row = list.current;
    if (!row || !sizes.current) return;
    if (!scrub.current) {
      scrub.current = measureSizes(row, sizes.current);
      row.setAttribute("data-scrub", "");
    }
    const shape = rowAt(position, scrub.current);
    shape.open.forEach((share, tab) => {
      row.style.setProperty(`--scrub-o-${tab}`, `${share}`);
      row.style.setProperty(`--scrub-w-${tab}`, `${shape.label[tab] ?? 0}px`);
    });
    row.style.setProperty("--pill-left", `${shape.pill.left}px`);
    row.style.setProperty("--pill-width", `${shape.pill.width}px`);
  };

  // The finger let go: the row finishes with the panels, in their time and on their curve, then has its own back.
  const letGo = (time: number) => {
    const row = list.current;
    if (!row) return;
    row.style.setProperty("--tab-time", `${time}ms`);
    row.style.setProperty("--tab-ease", SETTLE_EASE);
    window.clearTimeout(ownMotion.current);
    ownMotion.current = window.setTimeout(() => {
      row.style.removeProperty("--tab-time");
      row.style.removeProperty("--tab-ease");
    }, time + 40);
    scrub.current = null;
    row.removeAttribute("data-scrub");
    sections.forEach((_, tab) => {
      row.style.removeProperty(`--scrub-o-${tab}`);
      row.style.removeProperty(`--scrub-w-${tab}`);
    });
    // Back to the open tab; when the swipe changes tab, the layout effect sends the pill on as that renders.
    if (settled.current) placeMarks(row, settled.current, ghostMark.current);
  };

  const index = Math.max(0, sections.findIndex((section) => section.id === value));
  const swipe = usePanelSwipe({
    panels,
    index,
    count: sections.length,
    depth,
    onFollow: followSwipe,
    onLetGo: letGo,
    onSwipe: (next) => {
      const section = sections[next];
      if (!section) return;
      select(section.id);
      showPanelStart();
    },
  });

  // The band grows with the first pixels the panels slide under the row, so nothing changes at rest. The gap
  // is read as the page opens and when the window is resized, not on every scroll.
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      if (root.current) gap.current = Number.parseFloat(getComputedStyle(root.current).rowGap);
    };
    const update = () => {
      frame = 0;
      if (!bar.current || !panels.current) return;
      const under = depthUnder(bar.current, panels.current, gap.current);
      bar.current.style.setProperty("--tabs-band", `${Math.min(Math.max(under, 0), BAND_MAX)}px`);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const resize = () => {
      measure();
      schedule();
    };
    measure();
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const follow = (tab: number) => (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch") return;
    setGhost((last) => ({ index: tab, shown: true, slides: last?.shown ?? false }));
  };

  return (
    <Tabs
      ref={root}
      value={value}
      onValueChange={(next) => {
        if (typeof next !== "string") return;
        // A tap or a key: the panels move as usual, whatever a swipe last left on them.
        swipe.handBack(index);
        swipe.handBack(sections.findIndex((section) => section.id === next));
        select(next);
        showPanelStart();
      }}
      // A flex column, not a grid: a sticky grid item could not leave its own row.
      className={cn("flex flex-col gap-[clamp(28px,3.2vw,36px)]", className)}
    >
      <div
        ref={bar}
        className={cn(
          "sticky top-(--tabs-top) z-30 bg-background",
          // Below lg as wide as the window, like the name strip, so a panel swiped sideways passes under
          // the row, its band and its fade in the page's side margins too; the tabs keep their place.
          "max-lg:mx-[calc(-1*var(--page-x))] max-lg:px-(--page-x)",
          WIDE_BLEED,
          // Black above the row too. Below lg, 8px tucked under the name strip: Safari moves the two
          // separately and can leave a hairline between them while scrolling, which this fills (at rest it
          // lies in the empty space above the row). From lg, all the way up to the window's top edge.
          "before:absolute before:inset-x-0 before:bottom-full before:h-2 before:bg-background lg:before:h-(--tabs-top)",
          // Below them the band (--tabs-band, 0 at rest), then a 20px fade. At rest the fade lies over the
          // empty gap above the panels.
          "after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-[calc(var(--tabs-band,0px)+1.25rem)]",
          "after:bg-[linear-gradient(to_bottom,var(--color-background)_var(--tabs-band,0px),transparent)]",
        )}
      >
        {/* On a phone a smaller gap at least, so what is at the row's end stays beside the tabs. */}
        <div className="phone-zoom flex max-w-160 flex-wrap items-center justify-between gap-x-3 gap-y-3 sm:gap-x-6">
          <TabsList
            ref={list}
            aria-label={label}
            activateOnFocus
            onPointerLeave={() => setGhost((last) => last && { ...last, shown: false })}
            className="relative gap-0.5 rounded-lg bg-white/6 p-0 group-data-horizontal/tabs:h-9 lg:group-data-horizontal/tabs:h-[34px] [&[data-scrub]_*]:transition-none!"
          >
            <span
              ref={ghostMark}
              aria-hidden
              data-index={ghost?.index}
              className={cn(
                "pointer-events-none absolute inset-y-0 left-0 w-[var(--ghost-width,0px)] translate-x-[var(--ghost-left,0px)] rounded-lg bg-white/6",
                ghost?.shown ? "opacity-100" : "opacity-0",
                ghost?.slides
                  ? "[transition:opacity_160ms_ease,translate_380ms_var(--ease-tab),width_380ms_var(--ease-tab)]"
                  : "transition-opacity duration-160",
                "motion-reduce:transition-none",
              )}
            />
            {sections.map((section, tab) => (
              <TabsTrigger
                key={section.id}
                value={section.id}
                onPointerEnter={follow(tab)}
                className={cn(
                  TAB_BOX,
                  "justify-start gap-0 rounded-lg border-0 p-0 text-muted-foreground after:hidden transition-colors duration-200 hover:text-foreground dark:text-muted-foreground dark:hover:text-foreground",
                  "data-active:bg-transparent data-active:text-foreground dark:data-active:border-transparent dark:data-active:bg-transparent group-data-[variant=default]/tabs-list:data-active:shadow-none",
                  "focus-visible:border-transparent focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hot",
                )}
              >
                <TabFace icon={section.icon} label={section.label} index={tab} selected={section.id === value} />
              </TabsTrigger>
            ))}
            {/* The row as it will settle, laid out at once: placeMarks reads where the pill and ghost go. */}
            <span
              ref={settled}
              aria-hidden
              className="pointer-events-none invisible absolute top-0 left-0 flex w-max gap-0.5 [&_*]:transition-none!"
            >
              {sections.map((section, tab) => (
                <span key={section.id} data-selected={section.id === value || undefined} className={TAB_BOX}>
                  <TabFace icon={section.icon} label={section.label} index={tab} selected={section.id === value} still />
                </span>
              ))}
            </span>
            {/* Each tab closed, then open, one under another: a swipe reads the row's in-between shapes from them. */}
            <span
              ref={sizes}
              aria-hidden
              className="pointer-events-none invisible absolute top-0 left-0 flex w-max flex-col [&_*]:transition-none!"
            >
              {sections.map((section, tab) =>
                [false, true].map((open) => (
                  <span key={`${section.id}-${open}`} className={cn(TAB_BOX, "w-max")}>
                    <TabFace icon={section.icon} label={section.label} index={tab} selected={open} still />
                  </span>
                )),
              )}
            </span>
            <TabsPrimitive.Indicator
              renderBeforeHydration
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-0 z-10 flex gap-0.5 rounded-lg bg-foreground text-background",
                // Where the pill is headed (placeMarks). Before that runs, as when the page is still loading,
                // Base UI's measure of the active tab, which is right while nothing moves.
                "[--pill-l:var(--pill-left,var(--active-tab-left))] [--pill-w:var(--pill-width,var(--active-tab-width))]",
                // The right inset counts back from the list's own width, which changes as the tabs open and
                // close; the right edge stays at left + width throughout all the same.
                "[clip-path:inset(var(--active-tab-top)_calc(100%-var(--pill-l)-var(--pill-w))_calc(100%-var(--active-tab-top)-var(--active-tab-height))_var(--pill-l)_round_var(--radius-lg))]",
                "transition-[clip-path]",
                TAB_MOTION,
              )}
            >
              {sections.map((section, tab) => (
                <span key={section.id} className={TAB_BOX}>
                  <TabFace icon={section.icon} label={section.label} index={tab} selected={section.id === value} />
                </span>
              ))}
            </TabsPrimitive.Indicator>
          </TabsList>
          {aside}
        </div>
      </div>

      {/* Up and down, and pinching, stay the browser's; sideways moves come to the swipe. */}
      <div
        ref={panels}
        className={cn("grid min-w-0 flex-1 touch-pan-y touch-pinch-zoom lg:overflow-x-clip", WIDE_BLEED)}
        {...swipe.handlers}
      >
        {sections.map((section) => (
          <TabsContent
            key={section.id}
            value={section.id}
            keepMounted
            className={cn(
              // One column no wider than the panels: what is inside can never widen the page.
              "col-start-1 row-start-1 grid min-w-0 grid-cols-[minmax(0,1fr)] rounded-sm text-base focus-visible:outline-1 focus-visible:outline-offset-8 focus-visible:outline-white/25",
              // In from below when moving right, from above when moving left; out the other way, quicker.
              "motion-safe:[transition:opacity_320ms_ease_60ms,filter_360ms_ease,translate_620ms_var(--ease-spring),scale_620ms_var(--ease-spring)]",
              "motion-safe:data-ending-style:[transition:opacity_180ms_ease,filter_220ms_ease,translate_220ms_ease-out,scale_220ms_ease-out]",
              "data-starting-style:translate-y-2.5 data-starting-style:scale-99 data-starting-style:opacity-0 data-starting-style:blur-[6px]",
              "data-[activation-direction=left]:data-starting-style:-translate-y-1.5",
              "data-ending-style:pointer-events-none data-ending-style:-translate-y-1.5 data-ending-style:scale-99 data-ending-style:opacity-0 data-ending-style:blur-[6px]",
              "data-[activation-direction=left]:data-ending-style:translate-y-2.5",
              // A swipe moves the panels itself, over all of this (usePanelSwipe).
            )}
          >
            <PanelActive value={section.id === value}>{section.content}</PanelActive>
          </TabsContent>
        ))}
      </div>
    </Tabs>
  );
}
