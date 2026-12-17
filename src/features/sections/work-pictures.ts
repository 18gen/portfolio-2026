import { getImageProps } from "next/image";

/** A project's thumbnail is drawn at --thumb (WorkAccordion): clamp(64px, 12vw, 96px). */
export const THUMB_SIZES = "(min-width: 800px) 96px, (min-width: 534px) 12vw, 64px";

/**
 * An open project's picture: half the 640px column, beside the description, once the column is 588px or wider
 * (two columns of 280px and the 28px between); otherwise the whole column. Just above lg the profile takes
 * room and the column is a little under 588px.
 */
export const PANEL_SIZES = "(min-width: 1280px) 306px, (min-width: 1024px) 584px, (min-width: 660px) 306px, calc(100vw - 48px)";

/** A picture in the strip under an open project: 56px wide. */
export const STRIP_SIZES = "56px";

/**
 * An <img> of a picture as an open project shows it: the same files and sizes as its <Image>, so the browser
 * picks the same file, and finds it already loaded if it was warmed.
 */
export function panelPicture(src: string): HTMLImageElement {
  const { props } = getImageProps({ src, alt: "", fill: true, sizes: PANEL_SIZES });
  const image = document.createElement("img");
  image.alt = "";
  image.decoding = "async";
  if (props.sizes) image.sizes = props.sizes;
  if (props.srcSet) image.srcset = props.srcSet;
  image.src = props.src;
  return image;
}

/** Kept, so that a picture still loading is not let go of. */
const warm = new Map<string, HTMLImageElement>();

/** Starts loading a picture as an open project shows it, before its row opens. */
export function warmPanelPicture(src: string) {
  if (!warm.has(src)) warm.set(src, panelPicture(src));
}

/** A CSS background of the files given, the first on top; the ones not yet known are left out. */
export function backgroundOf(...sources: (string | undefined)[]): string {
  const layers = sources.filter((source): source is string => Boolean(source)).map((source) => `url("${source}")`);
  return layers.length > 0 ? layers.join(", ") : "none";
}
