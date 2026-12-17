"use client";

import { useEffect, useRef, type MouseEvent, type PointerEvent, type RefObject } from "react";

import { prefersReducedMotion } from "@/lib/motion";

import { axisOf, followOffset, SETTLE_EASE, settleTime, swipeTarget } from "./swipe";

/** A touch on the panels: where it began, which way it is going, and where it has been lately. */
interface Touch {
  id: number;
  x: number;
  y: number;
  axis: "x" | "y" | null;
  dx: number;
  /** The last moves, for how fast it was going as it let go. */
  moves: { t: number; x: number }[];
  /** False when motion is reduced: the panels stay put and change when the finger lets go. */
  follows: boolean;
  /** How far apart (px) the panels sit side by side: the width of what clips them (strideOf). */
  stride: number;
  /** How far (px) the page is scrolled into the panels as the swipe begins. */
  depth: number;
  /** Where the open panel is (px). */
  offset: number;
  /** The tab whose panel is shown beside the open one, if any. */
  beside: number | null;
}

/** The speed as the finger lets go is taken over this last stretch (ms). */
const LATELY = 100;

/**
 * Touches that something inside takes for itself: ⊕, which is touch-none, and a project's pictures, which
 * scroll sideways on their own (data-own-swipe). Past the last picture a swipe does not change the tab.
 */
const ownTouch = (target: EventTarget) =>
  target instanceof Element && target.closest(".touch-none, [data-own-swipe]") !== null;

/**
 * How far apart the panels sit side by side, so each comes in from the edge of what clips them: below lg
 * the window (the page clips sideways, globals.css); from lg their own box, which clips them in their column
 * so they never pass over the profile beside it (SectionTabs).
 */
function strideOf(box: HTMLElement | null): number {
  if (box && getComputedStyle(box).overflowX === "clip") return box.getBoundingClientRect().width;
  return document.documentElement.clientWidth;
}

/** Takes back what a swipe set on a panel, so its own classes place it again. */
function handBack(panel: HTMLElement | undefined) {
  for (const name of ["translate", "transform", "opacity", "filter", "scale", "transition"]) panel?.style.removeProperty(name);
}

/**
 * Readies a panel to move with the finger: still, and whole, whatever its classes would show while it
 * opens or closes. One shown beside the open panel is lowered by `depth`, so it shows from its start.
 */
function takeHold(panel: HTMLElement, depth: number) {
  panel.style.transition = "none";
  panel.style.opacity = "1";
  panel.style.filter = "none";
  panel.style.scale = "1";
  panel.style.transform = depth > 0 ? `translateY(${depth}px)` : "none";
}

/**
 * Swiping the panels sideways with a finger, the panels side by side like pages. The open panel follows the
 * finger (a quarter as far past either end), with the next or previous one beside it, as far away as what
 * clips them is wide (the window below lg, their column from lg), shown from its start; onFollow is told how many tabs along they are, so the tab row can follow too. Let go
 * past 30% of the width, or with a quick flick, and both carry on until the new panel is in place while
 * onSwipe is told which tab to show; otherwise they slide back. Either way the rest of the way takes
 * settleTime on SETTLE_EASE, as onLetGo is told first. Up and down stay the browser's (the panels are
 * touch-action: pan-y), and a mouse or a trackpad is left alone. With motion reduced nothing moves until
 * the finger lets go.
 * The panels are the container's children, in the tabs' order; a hidden one is shown beside the open one by
 * taking off its `hidden` for the swipe. Moves set styles directly: no re-renders.
 */
export function usePanelSwipe({
  panels,
  index,
  count,
  depth,
  onFollow,
  onLetGo,
  onSwipe,
}: {
  panels: RefObject<HTMLElement | null>;
  /** The open tab. */
  index: number;
  count: number;
  /** How far (px) the page is scrolled into the panels: the panel shown beside the open one is lowered as much. */
  depth: () => number;
  /** How many tabs along the panels are as the finger moves them, 1.5 being halfway from the second to the third. */
  onFollow: (position: number) => void;
  /** The finger has let go of a swipe the panels followed: they finish it in this long (ms). */
  onLetGo: (time: number) => void;
  /** The tab to show, and which way the finger went: -1 left (the next tab), 1 right. */
  onSwipe: (next: number, direction: -1 | 1) => void;
}) {
  const touch = useRef<Touch | null>(null);
  const swallowClick = useRef(false);
  /** The open tab as last rendered, for a swipe still settling after a tap opened another. */
  const open = useRef(index);
  const settling = useRef(0);
  /** What is left to do once the panels have finished moving. */
  const afterSettling = useRef<(() => void) | null>(null);

  useEffect(() => {
    open.current = index;
  }, [index]);
  useEffect(() => () => window.clearTimeout(settling.current), []);

  const panelAt = (i: number | null) => (i === null ? undefined : (panels.current?.children[i] as HTMLElement | undefined));

  /** Hides again a panel shown beside the open one, unless it has since been opened. */
  const putAway = (i: number) => {
    const panel = panelAt(i);
    handBack(panel);
    if (panel && i !== open.current) panel.setAttribute("hidden", "");
  };

  /** Ends at once what the last swipe left moving. */
  const settle = () => {
    window.clearTimeout(settling.current);
    const rest = afterSettling.current;
    afterSettling.current = null;
    rest?.();
  };

  const settleIn = (time: number, rest: () => void) => {
    settle();
    afterSettling.current = rest;
    settling.current = window.setTimeout(settle, time + 40);
  };

  /** Shows beside the open panel the one the finger is moving towards, putting away any other. */
  const showBeside = (now: Touch, side: -1 | 0 | 1) => {
    const next = index + side;
    const beside = side !== 0 && next >= 0 && next < count ? next : null;
    if (beside === now.beside) return;
    if (now.beside !== null) putAway(now.beside);
    now.beside = beside;
    const panel = panelAt(beside);
    if (!panel) return;
    panel.removeAttribute("hidden");
    takeHold(panel, now.depth);
  };

  const finish = (at: number, cancelled: boolean) => {
    const done = touch.current;
    touch.current = null;
    if (done?.axis !== "x") return;
    swallowClick.current = true;

    const width = panels.current?.getBoundingClientRect().width ?? 0;
    const lately = done.moves.filter((move) => move.t >= at - LATELY);
    const first = lately[0];
    const last = lately.at(-1);
    const velocity = first && last && last.t > first.t ? (last.x - first.x) / (last.t - first.t) : 0;
    const next = cancelled ? null : swipeTarget({ dx: done.dx, velocity, width, index, count });
    const direction = done.dx < 0 ? -1 : 1;

    if (!done.follows) {
      if (next !== null) onSwipe(next, direction);
      return;
    }

    const panel = panelAt(index);
    const besideAt = done.beside;
    const beside = panelAt(besideAt);
    // The open panel goes back, or a whole stride the way the finger went; the one beside keeps its distance.
    const to = next === null ? 0 : direction * done.stride;
    const time = settleTime(Math.abs(to - done.offset) / done.stride);
    const motion = `translate ${time}ms ${SETTLE_EASE}`;
    onLetGo(time);
    if (panel) {
      panel.style.transition = motion;
      panel.style.translate = `${to}px 0px`;
    }
    if (beside && besideAt !== null) {
      beside.style.transition = motion;
      beside.style.translate = `${to + (besideAt - index) * done.stride}px 0px`;
    }

    if (next === null) {
      settleIn(time, () => {
        handBack(panel);
        if (besideAt !== null) putAway(besideAt);
      });
      return;
    }
    if (!beside) {
      handBack(panel);
      onSwipe(next, direction);
      return;
    }
    // onSwipe scrolls the page back to the new panel's start, which it already shows from: it stays where it
    // is on screen, and the old one is held where it is too as it leaves. The old one is hidden once it has
    // left, its styles taken back when it is next shown.
    if (panel) panel.style.transform = done.depth > 0 ? `translateY(${-done.depth}px)` : "none";
    beside.style.transform = "none";
    settleIn(time, () => handBack(beside));
    onSwipe(next, direction);
  };

  return {
    /** Gives a panel back to its classes: call for the tabs involved when they change by other means. */
    handBack: (i: number) => {
      settle();
      handBack(panelAt(i));
    },
    handlers: {
      onPointerDown(event: PointerEvent<HTMLElement>) {
        swallowClick.current = false;
        if (event.pointerType !== "touch") return;
        // A second finger: this is a pinch, not a swipe.
        if (touch.current) return finish(event.timeStamp, true);
        if (event.defaultPrevented || ownTouch(event.target)) return;
        touch.current = {
          id: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          axis: null,
          dx: 0,
          moves: [{ t: event.timeStamp, x: event.clientX }],
          follows: false,
          stride: 0,
          depth: 0,
          offset: 0,
          beside: null,
        };
      },
      onPointerMove(event: PointerEvent<HTMLElement>) {
        const now = touch.current;
        if (!now || now.id !== event.pointerId) return;
        const dx = event.clientX - now.x;
        if (now.axis === null) {
          now.axis = axisOf(dx, event.clientY - now.y);
          if (now.axis === "y") touch.current = null;
          if (now.axis !== "x") return;
          // A swipe: whatever the last one left moving lands now.
          settle();
          now.follows = !prefersReducedMotion();
          now.stride = strideOf(panels.current);
          now.depth = Math.max(depth(), 0);
          const panel = panelAt(index);
          if (panel && now.follows) takeHold(panel, 0);
        }
        now.dx = dx;
        now.moves = [...now.moves.filter((move) => move.t >= event.timeStamp - LATELY), { t: event.timeStamp, x: event.clientX }];
        if (!now.follows || !now.stride) return;

        const panel = panelAt(index);
        if (!panel) return;
        const offset = followOffset(dx, index, count);
        now.offset = offset;
        showBeside(now, offset < 0 ? 1 : offset > 0 ? -1 : 0);
        panel.style.translate = `${offset}px 0px`;
        const beside = panelAt(now.beside);
        if (beside && now.beside !== null) beside.style.translate = `${offset + (now.beside - index) * now.stride}px 0px`;
        onFollow(index - offset / now.stride);
      },
      onPointerUp(event: PointerEvent<HTMLElement>) {
        if (touch.current?.id === event.pointerId) finish(event.timeStamp, false);
      },
      onPointerCancel(event: PointerEvent<HTMLElement>) {
        if (touch.current?.id === event.pointerId) finish(event.timeStamp, true);
      },
      // A swipe that ends over a link or a row must not also press it.
      onClickCapture(event: MouseEvent<HTMLElement>) {
        if (!swallowClick.current) return;
        swallowClick.current = false;
        event.preventDefault();
        event.stopPropagation();
      },
    },
  };
}
