"use client";

import { usePanelActive } from "@/features/sections/panel-active";

import { COPY, type BioFrameCopy } from "../constants";
import { useBioSession } from "../hooks/use-bio-session";
import { mockGenerator } from "../model/mock-generator";
import { BioCanvas } from "./bio-canvas";
import { BioHeading } from "./bio-heading";
import { FxLayer } from "./fx-layer";

/**
 * The biography is written by the visitor. Drag ⊕ ahead of the text, or press and hold below it, and
 * the next words are written toward the pointer one at a time; drag ⊕ back to rewind. Picked words
 * steer what comes next, and holding ⊕ opens a dial that sets the tone.
 */
export function InteractiveBio({ copy = COPY }: { copy?: BioFrameCopy }) {
  const session = useBioSession(mockGenerator);
  // The overlay is fixed to the window, so it would show over the other tabs; the session keeps running.
  const active = usePanelActive();

  // Nothing here can be selected, and a long press opens no menu: the words are pressed and ⊕ is dragged, and
  // in iOS a long press on them otherwise falls through to selecting the whole page.
  return (
    <section
      aria-label={copy.section}
      className="relative grid min-w-0 grid-rows-[auto_1fr] overflow-x-clip text-[clamp(16px,1.4vw,18px)] select-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none]"
    >
      <BioHeading hints={copy.hints} status={copy.status} resetLabel={copy.reset} onReset={() => session.reset()} />
      <BioCanvas session={session} />
      {active && <FxLayer session={session} />}
    </section>
  );
}
