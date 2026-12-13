import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

import { COPY } from "../constants";
import { useSnapshot } from "../hooks/use-bio-session";
import { useKnobControls } from "../hooks/use-knob-controls";
import { knobPoint } from "../scene";
import type { BioSession } from "../session";

const SIZE = 34;
const C = SIZE / 2;
const RIM_R = 8;
const RIM = 2 * Math.PI * RIM_R;
/** One short arc and five fading pieces trailing behind it. */
const COMET = [1, 0.65, 0.42, 0.26, 0.15, 0.07];

/** ⊕: a dot with a halo. While the text is being written, a comet runs round its rim. */
export function Knob({ session }: { session: BioSession }) {
  const snapshot = useSnapshot(session, (s) => s);
  const controls = useKnobControls(session);
  const button = useRef<HTMLButtonElement>(null);
  const { state, view } = snapshot;

  // A finger resting on ⊕ for half a second makes iOS start selecting text: its magnifier follows the drag,
  // and once the finger lifts the whole page is selected. Taking the touch's own default from its start
  // stops that; the drag and the hold run on pointer events, which still come. It must be a listener of its
  // own: React's onTouchStart is passive and cannot.
  useEffect(() => {
    const knob = button.current;
    if (!knob) return;
    const keep = (event: TouchEvent) => {
      if (event.cancelable) event.preventDefault();
    };
    knob.addEventListener("touchstart", keep, { passive: false });
    return () => knob.removeEventListener("touchstart", keep);
  }, []);
  const point = knobPoint(snapshot);
  const count = state.words.length;

  return (
    <button
      ref={button}
      type="button"
      role="slider"
      aria-label={COPY.knob}
      aria-orientation="vertical"
      aria-valuemin={state.seedCount}
      aria-valuenow={count}
      aria-valuetext={COPY.wordCount(count)}
      className={cn(
        "group/knob absolute top-0 left-0 z-[4] -mt-[17px] -ml-[17px] grid size-[34px] cursor-none touch-none place-items-center outline-none",
        view.dragging || view.dial || view.writing ? "text-hot" : "text-foreground",
        !point && "invisible",
      )}
      style={point ? { left: point.x, top: point.y } : undefined}
      {...controls}
    >
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden className="size-[34px] overflow-visible">
        <circle
          cx={C}
          cy={C}
          r={RIM_R}
          fill="none"
          stroke="currentColor"
          className={cn(
            "origin-[17px_17px] transition-[opacity,scale] duration-150",
            view.writing
              ? "opacity-22"
              : view.dragging || view.dial
                ? "scale-125 opacity-100"
                : "opacity-35 group-hover/knob:opacity-90 group-focus-visible/knob:opacity-90",
          )}
        />
        <g className={cn("opacity-0 transition-opacity duration-150", view.writing && "opacity-100")}>
          <g className={cn("origin-[17px_17px]", view.writing && "motion-safe:animate-knob-spin")}>
            {COMET.map((opacity, k) => (
              <circle
                key={k}
                cx={C}
                cy={C}
                r={RIM_R}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeDasharray={`4 ${RIM - 4}`}
                strokeDashoffset={(k * 4.2).toFixed(1)}
                opacity={opacity}
              />
            ))}
          </g>
        </g>
        <circle cx={C} cy={C} r={4.5} fill="black" />
        <circle cx={C} cy={C} r={3.5} fill="currentColor" />
      </svg>
    </button>
  );
}
