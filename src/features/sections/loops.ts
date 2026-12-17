import { useSyncExternalStore } from "react";

import { prefersReducedMotion } from "@/lib/motion";

/**
 * The Work tab's loops, fetched into memory so that each plays at once when its picture is shown. On a
 * computer they come one at a time from the top of the list down, at low priority and only once the page has
 * loaded, so they never crowd what the page itself needs. On a phone, or for a visitor saving data, a loop is
 * fetched only as its row opens: a few megabytes of loops nobody may open are not worth a phone's data. A
 * loop wanted now goes ahead of any queue.
 *
 * Until a loop is in memory its poster, which is the loop's first frame, stands in for it.
 */

/** Each loop's playable address: an object URL, or the file itself when fetching it failed. */
let ready: ReadonlyMap<string, string> = new Map();
const fetching = new Map<string, Promise<void>>();
const listeners = new Set<() => void>();
const queue: string[] = [];
let draining = false;

function settle(file: string, src: string) {
  ready = new Map(ready).set(file, src);
  for (const listener of listeners) listener();
}

/** Fetches one loop into memory, once; a failure leaves the browser to stream the file itself. */
export function fetchLoop(file: string, priority: RequestPriority = "low"): Promise<void> {
  const known = fetching.get(file);
  if (known) return known;
  const job = fetch(file, { priority })
    .then((response) => {
      if (!response.ok) throw new Error(`${file}: ${response.status}`);
      return response.blob();
    })
    .then(
      (blob) => settle(file, URL.createObjectURL(blob)),
      () => settle(file, file),
    );
  fetching.set(file, job);
  return job;
}

async function drain() {
  if (draining) return;
  draining = true;
  for (let file = queue.shift(); file !== undefined; file = queue.shift()) await fetchLoop(file);
  draining = false;
}

/** What the visitor's browser says about them, as far as the loops go. */
export interface LoopContext {
  /** They asked for less data (Chrome's Data Saver, Android's Lite mode). */
  saveData: boolean;
  /** They asked for less motion: no loop plays at all. */
  reducedMotion: boolean;
  /** A mouse or trackpad: a computer, where hovering comes before a click. */
  finePointer: boolean;
}

/**
 * When loops are fetched: all of them ahead on a computer; each only as its row opens on a phone or for
 * someone saving data; never for someone asking for less motion, since none would play.
 */
export function loopPolicy({ saveData, reducedMotion, finePointer }: LoopContext): "ahead" | "on-open" | "never" {
  if (reducedMotion) return "never";
  return finePointer && !saveData ? "ahead" : "on-open";
}

/** Whether the visitor has asked for less data, where the browser says so. */
function savesData(): boolean {
  const connection: unknown = Reflect.get(navigator, "connection");
  return typeof connection === "object" && connection !== null && Reflect.get(connection, "saveData") === true;
}

/** The policy for this visitor, read from the browser. */
function policyHere() {
  return loopPolicy({
    saveData: savesData(),
    reducedMotion: prefersReducedMotion(),
    finePointer: window.matchMedia("(hover: hover) and (pointer: fine)").matches,
  });
}

/** Fetches a loop now, ahead of any queue, as its row opens; never for less motion. */
export function wantLoop(file: string | undefined) {
  if (file && policyHere() !== "never") void fetchLoop(file, "high");
}

/**
 * Fetches these loops in this order, one after another, once the page has finished loading and the browser
 * is idle; on a computer only (loopPolicy).
 */
export function queueLoops(files: readonly string[]): () => void {
  if (policyHere() !== "ahead") return () => {};
  // Safari has no idle callbacks: a short wait stands in.
  const idle = typeof window.requestIdleCallback === "function";
  let pending: number | undefined;
  const begin = () => {
    for (const file of files) if (!fetching.has(file) && !queue.includes(file)) queue.push(file);
    void drain();
  };
  const start = () => {
    pending = idle ? window.requestIdleCallback(begin, { timeout: 2000 }) : window.setTimeout(begin, 300);
  };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
  return () => {
    window.removeEventListener("load", start);
    if (pending === undefined) return;
    if (idle) window.cancelIdleCallback(pending);
    else window.clearTimeout(pending);
  };
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const NONE: ReadonlyMap<string, string> = new Map();

/** The loops ready to play, by file. */
export function useLoops(): ReadonlyMap<string, string> {
  return useSyncExternalStore(
    subscribe,
    () => ready,
    () => NONE,
  );
}
