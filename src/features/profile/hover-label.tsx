"use client";

import { Tooltip } from "@base-ui/react/tooltip";

import { cn } from "@/lib/utils";

/** What a label says: what the button is, then a little more, such as where it goes. */
export interface HoverLabelContent {
  title: string;
  detail?: string;
  /** The detail in the monospace face, for an account or an address. */
  mono?: boolean;
}

export type HoverLabelHandle = Tooltip.Handle<HoverLabelContent>;

/** Joins a row's buttons to the one label they share. Make one per row, once (useState(createHoverLabel)). */
export function createHoverLabel(): HoverLabelHandle {
  return Tooltip.createHandle<HoverLabelContent>();
}

/**
 * Around the rows with labels. The first label waits a moment, so a pointer passing by shows none; while one
 * is shown, or just after, the next comes at once.
 */
export function HoverLabelProvider({ children }: { children: React.ReactNode }) {
  return <Tooltip.Provider delay={300}>{children}</Tooltip.Provider>;
}

/** A button of a row: give it the row's handle and what its label says (payload), and render it as the link or button it is. */
export const HoverLabelTrigger = Tooltip.Trigger;

// Where the label goes, and its size, glide on one curve as the pointer moves along the row.
const GLIDE = "duration-350 ease-out-quint data-instant:transition-none motion-reduce:transition-none";

const POPUP = cn(
  "relative h-(--popup-height,auto) w-(--popup-width,auto) origin-(--transform-origin) rounded-[10px] border border-white/10 bg-[#1c1c1f]",
  "shadow-[0_12px_32px_rgb(0_0_0/0.6)]",
  // It grows in from just smaller, and fades sooner than it moves.
  "transition-[width,height,opacity,scale] [transition-duration:350ms,350ms,150ms,150ms]",
  "data-ending-style:scale-96 data-ending-style:opacity-0 data-starting-style:scale-96 data-starting-style:opacity-0",
  GLIDE,
);

// A small point under the label, at the button it names; it moves along with it. As Base UI draws it, a
// square turned 45°, half of it clipped away, drawn over the label's border so no line crosses its foot.
const ARROW = cn(
  "relative block h-1.5 w-3 overflow-clip transition-[left]",
  "data-[side=bottom]:-top-1.5 data-[side=top]:-bottom-1.5 data-[side=top]:rotate-180",
  "before:absolute before:bottom-0 before:left-1/2 before:size-[calc(6px*sqrt(2))] before:border before:border-white/10 before:bg-[#1c1c1f] before:content-['']",
  "before:[transform:translate(-50%,50%)_rotate(45deg)]",
  GLIDE,
);

// The words: what was there leaves the way the pointer went, and the new ones come in from the other side.
// Each keeps the label's width while it moves, so its lines never rewrap.
const VIEWPORT = cn(
  "relative block size-full overflow-clip px-(--pad) pt-[7px] pb-2 [--pad:11px]",
  "[&_[data-current]]:w-[calc(var(--popup-width)-2*var(--pad))] [&_[data-previous]]:w-[calc(var(--popup-width)-2*var(--pad))]",
  "[&_[data-current]]:transition-[translate,opacity] [&_[data-current]]:[transition-duration:350ms,175ms] [&_[data-current]]:ease-out-quint",
  "[&_[data-previous]]:transition-[translate,opacity] [&_[data-previous]]:[transition-duration:350ms,175ms] [&_[data-previous]]:ease-out-quint",
  "data-[activation-direction~=right]:[&_[data-current][data-starting-style]]:translate-x-4 data-[activation-direction~=right]:[&_[data-current][data-starting-style]]:opacity-0",
  "data-[activation-direction~=right]:[&_[data-previous][data-ending-style]]:-translate-x-4 data-[activation-direction~=right]:[&_[data-previous][data-ending-style]]:opacity-0",
  "data-[activation-direction~=left]:[&_[data-current][data-starting-style]]:-translate-x-4 data-[activation-direction~=left]:[&_[data-current][data-starting-style]]:opacity-0",
  "data-[activation-direction~=left]:[&_[data-previous][data-ending-style]]:translate-x-4 data-[activation-direction~=left]:[&_[data-previous][data-ending-style]]:opacity-0",
  "[[data-instant]_&_[data-current]]:transition-none [[data-instant]_&_[data-previous]]:transition-none",
  "motion-reduce:[&_[data-current]]:transition-none motion-reduce:[&_[data-previous]]:transition-none",
);

/**
 * The label a row of buttons shares, above the one the pointer is on (or that has the keyboard's focus):
 * what it is, and under it a little more. Moving along the row, it glides to the next button, fitting
 * itself to the new words, which slide in from the side the pointer came from.
 * Only for a mouse or the keyboard: a tap shows nothing, so on phones the buttons are as they were. The
 * buttons keep their own names (aria-label), so the label is for the eye alone.
 */
export function HoverLabel({ handle }: { handle: HoverLabelHandle }) {
  return (
    <Tooltip.Root handle={handle}>
      {({ payload }) => (
        <Tooltip.Portal>
          <Tooltip.Positioner
            side="top"
            sideOffset={10}
            className={cn(
              "z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom,transform]",
              GLIDE,
            )}
          >
            <Tooltip.Popup className={POPUP}>
              <Tooltip.Arrow className={ARROW} />
              <Tooltip.Viewport className={VIEWPORT}>
                {payload && (
                  <span className="flex flex-col gap-px whitespace-nowrap">
                    <span className="text-[12.5px] leading-[17px] font-medium text-foreground">{payload.title}</span>
                    {payload.detail && (
                      <span className={cn("text-xs leading-4 text-muted-foreground", payload.mono && "font-mono text-[11.5px]")}>
                        {payload.detail}
                      </span>
                    )}
                  </span>
                )}
              </Tooltip.Viewport>
            </Tooltip.Popup>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      )}
    </Tooltip.Root>
  );
}
