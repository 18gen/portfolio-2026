"use client";

import { ArrowUpRight, Check, Copy, FileText, Mail } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

const NOTE_MS = 1400;

export interface ContactCopy {
  contact: string;
  resume: string;
  email: string;
  copyEmail: string;
  copied: string;
  copyFailed: string;
}

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hot";
/** As tall as the tabs and "Ask AI about me", so the buttons on the page line up. */
const BOX = "flex h-9 items-center gap-2 text-sm font-medium transition-colors lg:h-[34px]";

/**
 * The two ways a recruiter gets in touch, first among the buttons: the résumé, which opens in a new tab,
 * and email. Email is a split button: its label opens the mail app, and the square beside it copies the
 * address, for anyone whose browser has no mail app set up.
 */
export function ContactLinks({ email, resume, copy }: { email: string; resume: string; copy: ContactCopy }) {
  const [note, setNote] = useState<"copied" | "failed" | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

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

  return (
    <nav aria-label={copy.contact} className="flex flex-wrap items-center gap-2">
      <a
        href={resume}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(BOX, "rounded-lg bg-foreground pr-2.5 pl-3 text-background hover:bg-foreground/85", FOCUS)}
      >
        <FileText aria-hidden className="size-4" />
        {copy.resume}
        <ArrowUpRight aria-hidden className="-ml-0.5 size-3.5 opacity-55" />
      </a>
      <div className="flex rounded-lg bg-white/6">
        <a href={`mailto:${email}`} title={email} className={cn(BOX, "rounded-l-lg pr-2.5 pl-3 hover:bg-white/10", FOCUS)}>
          <Mail aria-hidden className="size-4" />
          {copy.email}
        </a>
        <span aria-hidden className="my-2 w-px bg-white/10" />
        <button
          type="button"
          onClick={() => void copyEmail()}
          aria-label={copy.copyEmail}
          title={copy.copyEmail}
          className={cn(BOX, "justify-center rounded-r-lg px-2.5 text-muted-foreground hover:bg-white/10 hover:text-foreground", FOCUS)}
        >
          {note === "copied" ? <Check aria-hidden className="size-4 text-foreground" /> : <Copy aria-hidden className="size-4" />}
        </button>
      </div>
      <span aria-live="polite" className="sr-only">
        {note && (note === "copied" ? copy.copied : copy.copyFailed)}
      </span>
    </nav>
  );
}
