import { useEffect, useRef, useState } from "react";

/** How long the note says how a copy went. */
const NOTE_MS = 1400;

/**
 * Copies text to the clipboard, and says for a moment how that went: note is "copied" or "failed", then
 * null again. Where the browser has no clipboard (an insecure page, an old browser) it fails.
 */
export function useCopy() {
  const [note, setNote] = useState<"copied" | "failed" | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async (text: string) => {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(text);
      setNote("copied");
    } catch {
      setNote("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNote(null), NOTE_MS);
  };

  return { note, copy };
}
