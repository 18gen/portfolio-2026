import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import type { Locale } from "@/features/i18n/locale";
import { PROFILE } from "@/features/profile/profile";

import { SITE_URL } from "../site";

/** The size every site that shows a shared link expects. */
export const SHARE_CARD_SIZE = { width: 1200, height: 630 };

const FONTS = join(process.cwd(), "src/features/site/share-card/fonts");

/** The faint ring the photo has on the page. */
const RING = "0 0 0 2px rgba(255,255,255,0.15)";

/** What the card says, for the people who cannot see it. */
export function shareCardAlt(locale: Locale): string {
  return `${PROFILE.name[locale]}${locale === "ja" ? "：" : ": "}${PROFILE.headline[locale].join(" ")}`;
}

/** The site's own domain, for the card's foot; none while it runs on this computer. */
function domain(): string | null {
  const host = new URL(SITE_URL).hostname.replace(/^www\./, "");
  return host === "localhost" || host === "127.0.0.1" ? null : host;
}

/**
 * The picture a link to the site shows where it is shared (Open Graph): as the profile reads on the page,
 * the round photo, the name and the headline, white on black, with the domain at the foot. Made once, at
 * build time, from the fonts beside this file (Geist; Noto Sans JP for Japanese, see glyphs.ts).
 */
export async function shareCard(locale: Locale): Promise<ImageResponse> {
  const ja = locale === "ja";
  const [photo, regular, bold, mono] = await Promise.all([
    PROFILE.photo ? readFile(join(process.cwd(), "public", PROFILE.photo)) : null,
    readFile(join(FONTS, ja ? "NotoSansJP-Regular.woff" : "Geist-Regular.woff")),
    readFile(join(FONTS, ja ? "NotoSansJP-Bold.woff" : "Geist-SemiBold.woff")),
    readFile(join(FONTS, "GeistMono-Regular.woff")),
  ]);
  const sans = ja ? "Noto Sans JP" : "Geist";
  const foot = domain();

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        padding: "88px 96px",
        background: "#000",
        color: "#fafafa",
        fontFamily: sans,
      }}
    >
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element -- drawn into a picture, not a page
        <img
          src={`data:image/jpeg;base64,${photo.toString("base64")}`}
          alt=""
          width={168}
          height={168}
          style={{ borderRadius: 84, objectFit: "cover", boxShadow: RING }}
        />
      ) : (
        <div
          style={{
            width: 168,
            height: 168,
            borderRadius: 84,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(255,255,255,0.1)",
            boxShadow: RING,
            fontSize: 56,
          }}
        >
          {PROFILE.initials}
        </div>
      )}
      <div style={{ marginTop: 44, fontSize: 84, lineHeight: "92px", fontWeight: ja ? 700 : 600, letterSpacing: "-0.02em" }}>
        {PROFILE.name[locale]}
      </div>
      {PROFILE.headline[locale].map((line) => (
        <div key={line} style={{ marginTop: 14, fontSize: 44, lineHeight: "56px", color: "#a1a1aa" }}>
          {line}
        </div>
      ))}
      {foot && (
        <div style={{ marginTop: "auto", fontFamily: "Geist Mono", fontSize: 26, lineHeight: "32px", color: "#8c8c90" }}>{foot}</div>
      )}
    </div>,
    {
      ...SHARE_CARD_SIZE,
      fonts: [
        { name: sans, data: regular, weight: 400, style: "normal" },
        { name: sans, data: bold, weight: ja ? 700 : 600, style: "normal" },
        { name: "Geist Mono", data: mono, weight: 400, style: "normal" },
      ],
    },
  );
}
