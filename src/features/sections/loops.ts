import { useSyncExternalStore } from "react";

/**
 * The Work tab's loops, fetched into memory so that each plays at once when its picture is shown. They come
 * one at a time from the top of the list down, at low priority and only once the page has loaded, so they
 * never crowd what the page itself needs. A loop wanted now (its row just opened) goes ahead of the queue.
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

/** Whether the visitor has asked for less data, where the browser says so. */
function savesData(): boolean {
  const connection: unknown = Reflect.get(navigator, "connection");
  return typeof connection === "object" && connection !== null && Reflect.get(connection, "saveData") === true;
}

/**
 * Fetches these loops in this order, one after another, once the page has finished loading and the browser
 * is idle. Nothing is fetched ahead for a visitor saving data or asking for less motion: loops do not play
 * for the second, and the first gets each loop only when its picture is shown.
 */
export function queueLoops(files: readonly string[]): () => void {
  if (savesData() || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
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
