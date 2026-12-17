"use client";

import { cn } from "@/lib/utils";

import { useLoopProgress } from "../loops";

/**
 * A 2px line along the bottom of the open picture that fills as its loop arrives, and fades once the loop
 * plays. It shows only when a loop takes longer than a moment (150ms), so a quick one never flickers it,
 * and never for a loop that was ready before its row opened.
 */
export function LoopProgress({ file }: { file: string }) {
  const fraction = useLoopProgress(file);
  const loading = fraction !== null && fraction < 1;
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-white/14 motion-reduce:transition-none",
        loading ? "opacity-100 [transition:opacity_300ms_ease_150ms]" : "opacity-0 [transition:opacity_300ms_ease]",
      )}
    >
      <div
        className="h-full origin-left bg-white/90 [transition:scale_120ms_linear] motion-reduce:transition-none"
        style={{ scale: `${fraction ?? 0} 1` }}
      />
    </div>
  );
}
