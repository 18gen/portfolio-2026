import { ArrowUpRight, FileText } from "lucide-react";
import { getImageProps } from "next/image";

import { cn } from "@/lib/utils";

/** A transparent pixel: the picture below lg, where the preview is hidden. */
const BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

/**
 * The résumé on a computer: the top 70% of its first page as a picture, fading into the page at its foot,
 * with a button in its middle. The whole picture opens the PDF in a new tab. Nothing moves on hover; only
 * the button turns white, outlined in grey so it stays apart from the white page behind it.
 */
export function ResumePreview({
  href,
  src,
  label,
  note,
  className,
}: {
  /** The PDF. */
  href: string;
  /** Page 1 as a picture in /public, US Letter (816 × 1056). */
  src: string;
  /** The button's words, e.g. "Open resume". */
  label: string;
  /** For screen readers, after the label: that it is a PDF in a new tab. */
  note: string;
  className?: string;
}) {
  // Shown from lg only, where it is the largest thing on the first screen: fetched early and first there, and
  // never below lg, where no source matches and the <img> keeps an empty picture.
  const {
    props: { srcSet, sizes, ...image },
  } = getImageProps({ src, alt: "", width: 816, height: 1056, sizes: "272px", loading: "eager", fetchPriority: "high" });

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "group relative block rounded-t-[10px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hot",
        className,
      )}
    >
      {/* The fade is a mask on the picture alone, so neither the focus ring nor the button fades with it. */}
      <span className="block aspect-[816/739] overflow-hidden rounded-t-[10px] bg-white [mask-image:linear-gradient(#000_30%,transparent)]">
        <picture>
          <source media="(min-width: 64rem)" srcSet={srcSet} sizes={sizes} />
          <img {...image} src={BLANK} alt="" className="w-full" />
        </picture>
      </span>
      <span
        className={cn(
          "pointer-events-none absolute top-[40%] left-1/2 flex h-10 -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full pr-4 pl-3.5",
          "bg-[rgb(17_17_19/0.82)] text-sm font-medium whitespace-nowrap text-foreground backdrop-blur-md",
          "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14),0_10px_30px_rgb(0_0_0/0.35)]",
          "transition-[color,background-color,box-shadow] duration-200",
          "group-hover:bg-foreground group-hover:text-background group-hover:shadow-[inset_0_0_0_1px_rgb(0_0_0/0.22),0_10px_30px_rgb(0_0_0/0.35)]",
          "group-focus-visible:bg-foreground group-focus-visible:text-background group-focus-visible:shadow-[inset_0_0_0_1px_rgb(0_0_0/0.22),0_10px_30px_rgb(0_0_0/0.35)]",
        )}
      >
        <FileText aria-hidden className="size-4" />
        {label}
        <ArrowUpRight aria-hidden className="size-3.5 opacity-60" />
        <span className="sr-only"> {note}</span>
      </span>
    </a>
  );
}
