import type { Metadata, ResolvingMetadata, Viewport } from "next";

import { LOCALES, localePath, type Locale } from "@/features/i18n/locale";
import { PROFILE } from "@/features/profile/profile";

import { SITE_URL } from "./site";

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

/** The site's name in a language. The Japanese one carries the English name too, as people search for either. */
export function siteName(locale: Locale): string {
  return locale === "ja" ? `${PROFILE.name.ja}（${PROFILE.name.en}）` : PROFILE.name.en;
}

/** Shared by both root layouts. */
export function rootMetadata(locale: Locale): Metadata {
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: siteName(locale), template: `%s · ${siteName(locale)}` },
    description: PROFILE.summary[locale],
    authors: [{ name: PROFILE.name.en, url: SITE_URL }],
  };
}

/**
 * A page's generateMetadata, for a page that exists in every language at the same path: its canonical and
 * hreflang links, and what a shared link to it shows. A page's own openGraph replaces its parents' whole,
 * so the share card its language's pages have (opengraph-image.tsx) is carried over from them.
 */
export function pageMetadata(locale: Locale, path: `/${string}`, extra: Metadata = {}) {
  const fields = pageFields(locale, path, extra);
  return async (_props: unknown, parent: ResolvingMetadata): Promise<Metadata> => ({
    ...fields,
    openGraph: { ...fields.openGraph, images: (await parent).openGraph?.images },
  });
}

function pageFields(locale: Locale, path: `/${string}`, extra: Metadata): Metadata {
  const languages = Object.fromEntries(LOCALES.map((l) => [l, localePath(l, path)]));
  const title = typeof extra.title === "string" ? `${extra.title} · ${siteName(locale)}` : siteName(locale);
  const description = extra.description ?? PROFILE.summary[locale];
  return {
    ...extra,
    alternates: {
      canonical: localePath(locale, path),
      languages: { ...languages, "x-default": localePath("en", path) },
    },
    openGraph: {
      type: "profile",
      siteName: siteName(locale),
      title,
      description: description ?? undefined,
      url: localePath(locale, path),
      locale: locale === "ja" ? "ja_JP" : "en_US",
    },
    // Shown large, as the card is made to be.
    twitter: { card: "summary_large_image" },
  };
}
