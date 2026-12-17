"use client";

import { ChevronDown, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type PointerEvent } from "react";

import { cn } from "@/lib/utils";

/** Pointer resting on the button this long opens the menu; leaving for this long closes it. */
const OPEN_MS = 80;
const CLOSE_MS = 180;
const NOTE_MS = 1400;

export interface AskAiCopy {
  button: string;
  chatgpt: string;
  claude: string;
  copied: string;
  copyFailed: string;
  open: string;
}

/**
 * "Ask AI": opens on hover and on click (touch and keyboard), and closes when the pointer
 * leaves, on Escape, or when focus moves out. A disclosure, not an ARIA menu: its items are plain
 * links and a button in the tab order. The menu hangs from the button's left edge, or with align "end" from
 * its right edge, for a button at the right end of a row.
 */
export function AskAi({
  copy,
  prompt,
  profileHref,
  align = "start",
  icon = true,
}: {
  copy: AskAiCopy;
  prompt: string;
  profileHref: string;
  align?: "start" | "end";
  /** The speech bubble before the words. Left out where the button should stay quiet, as beside a name. */
  icon?: boolean;
}) {
  const [open, setOpen] = useState(false);
  /** Opened by a click stays open on a second hover; a second click closes it. */
  const [openedBy, setOpenedBy] = useState<"hover" | "click">("hover");
  const [note, setNote] = useState<"copied" | "failed" | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const noteTimer = useRef<number | undefined>(undefined);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const router = useRouter();

  // The profile page is fetched as the menu opens, not with every visit: few open it.
  useEffect(() => {
    if (open) router.prefetch(profileHref);
  }, [open, profileHref, router]);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      window.clearTimeout(noteTimer.current);
    },
    [],
  );

  const schedule = (run: () => void, ms: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(run, ms);
  };

  const enter = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    window.clearTimeout(timer.current);
    if (!open) {
      schedule(() => {
        setOpen(true);
        setOpenedBy("hover");
      }, OPEN_MS);
    }
  };

  const leave = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    window.clearTimeout(timer.current);
    if (open) schedule(() => setOpen(false), CLOSE_MS);
  };

  const toggle = () => {
    window.clearTimeout(timer.current);
    if (!open) {
      setOpen(true);
      setOpenedBy("click");
    } else if (openedBy === "click") {
      setOpen(false);
    } else {
      setOpenedBy("click");
    }
  };

  const copyPrompt = async () => {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(prompt);
      setNote("copied");
    } catch {
      setNote("failed");
    }
    window.clearTimeout(noteTimer.current);
    noteTimer.current = window.setTimeout(() => setNote(null), NOTE_MS);
  };

  const item =
    "flex h-9 w-full items-center justify-between gap-3 rounded-lg px-2.5 text-left text-sm text-foreground transition-colors hover:bg-white/6 focus-visible:bg-white/6 focus-visible:outline-none";

  return (
    <div
      className="relative w-fit"
      onPointerEnter={enter}
      onPointerLeave={leave}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          button.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
        className="flex h-9 items-center gap-2 rounded-lg bg-white/6 px-2.5 text-sm font-medium lg:h-[34px] text-foreground transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hot"
      >
        {icon && <MessageCircle aria-hidden className="size-4" />}
        {copy.button}
        {/* Not on the narrowest phones, so the button still fits at the end of the tab row there. */}
        <ChevronDown
          aria-hidden
          className={cn(
            "size-3.5 text-muted-foreground transition-transform duration-620 ease-spring motion-reduce:transition-none max-[380px]:hidden",
            open && "rotate-180",
          )}
        />
      </button>

      <div
        id={panelId}
        inert={!open}
        className={cn(
          // z-40: over what lies under it, the tab row (z-30) and the panels passing under that.
          "absolute top-11 z-40 w-68 lg:top-[42px] rounded-xl bg-[#111113] p-1.5 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.1),0_16px_40px_rgb(0_0_0/0.7)]",
          align === "end" ? "right-0 origin-[calc(100%-16px)_0]" : "left-0 origin-[16px_0]",
          // A strip over the gap above, so the pointer can cross from the button without closing it.
          "before:absolute before:inset-x-0 before:-top-2.5 before:h-2.5",
          open
            ? "visible opacity-100 [transition:opacity_160ms_ease,translate_620ms_var(--ease-spring),scale_620ms_var(--ease-spring),visibility_0s]"
            : "pointer-events-none invisible -translate-y-1.5 scale-97 opacity-0 [transition:opacity_140ms_ease,translate_200ms_ease,scale_200ms_ease,visibility_0s_200ms]",
          "motion-reduce:transition-none",
        )}
      >
        <a
          href={`https://chatgpt.com/?q=${encodeURIComponent(prompt)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={item}
          onClick={() => setOpen(false)}
        >
          {copy.chatgpt}
          <span aria-hidden className="text-muted-foreground">
            ↗
          </span>
        </a>
        <button type="button" className={item} onClick={() => void copyPrompt()}>
          {copy.claude}
          <span className="font-mono text-[length:calc(11px*var(--phone-zoom))] whitespace-nowrap text-muted-foreground">
            {note && (note === "copied" ? copy.copied : copy.copyFailed)}
          </span>
        </button>
        <div aria-hidden className="mx-1 my-1.5 h-px bg-white/8" />
        <Link href={profileHref} prefetch={false} className={item}>
          {copy.open}
          <span aria-hidden className="font-mono text-[length:calc(11px*var(--phone-zoom))] text-muted-foreground">
            /ai
          </span>
        </Link>
        <span aria-live="polite" className="sr-only">
          {note && (note === "copied" ? copy.copied : copy.copyFailed)}
        </span>
      </div>
    </div>
  );
}
