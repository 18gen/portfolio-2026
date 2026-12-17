"use client";

import { Check, Copy, FileText, Mail } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { createHoverLabel, HoverLabel, type HoverLabelContent, HoverLabelTrigger } from "./hover-label";

const NOTE_MS = 1400;

export interface ContactCopy {
  contact: string;
  resume: string;
  email: string;
  copyEmail: string;
  copied: string;
  copyFailed: string;
  hover: {
    mail: HoverLabelContent;
    copy: HoverLabelContent;
    copied: string;
    failed: string;
  };
}

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hot";
/** As tall as the tabs. */
const BOX = "flex h-9 items-center gap-2 text-sm font-medium transition-colors";

/**
 * The two ways a recruiter gets in touch: the résumé, which opens in a new tab, and the email address,
 * which opens the mail app, with a button beside it that copies it, for anyone whose browser has no mail
 * app set up.
 * From lg the address and its copy button, plain and always there; the résumé is then a picture of its
 * first page, under them (ResumePreview). Below lg a row of two plain buttons, Résumé and Email; Email
 * opens that same address and copy button as a popup above the row, which closes on a second tap, a tap
 * anywhere else, or Escape.
 * On hover the address and the copy button share one label (HoverLabel), which says what each does; once
 * the address is copied, the copy button's says so, with the address under it.
 */
export function ContactLinks({ email, resume, copy }: { email: string; resume: string; copy: ContactCopy }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState<"copied" | "failed" | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const root = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const popupId = useId();
  const [hoverLabel] = useState(createHoverLabel);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    const away = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const copyEmail = async () => {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(email);
      setNote("copied");
    } catch {
      setNote("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNote(null), NOTE_MS);
  };

  const copyLabel: HoverLabelContent =
    note === "copied"
      ? { title: copy.hover.copied, detail: email, mono: true }
      : note === "failed"
        ? { title: copy.hover.failed }
        : copy.hover.copy;

  return (
    // Pulled left by the buttons' padding, so their first icon lines up with the name.
    <nav ref={root} aria-label={copy.contact} className="relative -ml-2.5 flex items-center gap-x-1">
      <a
        href={resume}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(BOX, "rounded-lg px-2.5 hover:bg-white/6 lg:hidden", FOCUS)}
      >
        <FileText aria-hidden className="size-4" />
        {copy.resume}
      </a>
      <button
        ref={toggle}
        type="button"
        aria-expanded={open}
        aria-controls={popupId}
        onClick={() => setOpen((last) => !last)}
        className={cn(BOX, "rounded-lg px-2.5 hover:bg-white/6 lg:hidden", FOCUS)}
      >
        <Mail aria-hidden className="size-4" />
        {copy.email}
      </button>
      <div
        id={popupId}
        className={cn(
          // Below lg the popup: above the row, from its left edge, rising from just below its place.
          // Hidden (invisible) it is out of the tab order and of what screen readers read.
          "absolute bottom-[calc(100%+8px)] left-0.5 z-40 flex h-14 origin-[16px_100%] items-center gap-3 rounded-2xl bg-[#1c1c1f] pr-2 pl-[18px] whitespace-nowrap",
          "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.1),0_16px_40px_rgb(0_0_0/0.7)]",
          open
            ? "visible opacity-100 [transition:opacity_160ms_ease,translate_620ms_var(--ease-spring),scale_620ms_var(--ease-spring),visibility_0s]"
            : "invisible translate-y-1.5 scale-97 opacity-0 [transition:opacity_140ms_ease,translate_200ms_ease,scale_200ms_ease,visibility_0s_200ms]",
          "motion-reduce:transition-none",
          // From lg always there, in place and plain: the address, then its copy button. z-auto there too, as a
          // flex item keeps its z-index though static, and Ask AI's menu beside the name must cover it.
          "lg:visible lg:static lg:z-auto lg:h-auto lg:translate-y-0 lg:scale-100 lg:gap-0.5 lg:rounded-none lg:bg-transparent lg:p-0 lg:opacity-100 lg:shadow-none lg:transition-none",
        )}
      >
        <HoverLabelTrigger
          handle={hoverLabel}
          payload={copy.hover.mail}
          render={
            <a
              href={`mailto:${email}`}
              className={cn(
                "flex min-w-0 items-center text-[length:calc(16px*var(--phone-zoom))] transition-colors",
                "lg:h-9 lg:gap-2 lg:rounded-lg lg:px-2.5 lg:text-sm lg:font-medium lg:hover:bg-white/6",
                FOCUS,
              )}
            />
          }
        >
          <Mail aria-hidden className="hidden size-4 flex-none lg:block" />
          <span className="truncate">{email}</span>
        </HoverLabelTrigger>
        {/* Its label stays open when pressed, to say the address was copied. */}
        <HoverLabelTrigger
          handle={hoverLabel}
          payload={copyLabel}
          closeOnClick={false}
          type="button"
          onClick={() => void copyEmail()}
          aria-label={copy.copyEmail}
          className={cn(
            "flex size-10 flex-none items-center justify-center rounded-[10px] text-muted-foreground transition-colors hover:bg-white/6 hover:text-foreground",
            "lg:size-9 lg:rounded-lg",
            FOCUS,
          )}
        >
          {note === "copied" ? (
            <Check aria-hidden className="size-[18px] text-foreground lg:size-4" />
          ) : (
            <Copy aria-hidden className="size-[18px] lg:size-4" />
          )}
        </HoverLabelTrigger>
      </div>
      <HoverLabel handle={hoverLabel} />
      <span aria-live="polite" className="sr-only">
        {note && (note === "copied" ? copy.copied : copy.copyFailed)}
      </span>
    </nav>
  );
}
