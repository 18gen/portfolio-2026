import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import type { Locale } from "@/features/i18n/locale";
import { PROFILE } from "@/features/profile/profile";

/** The size every site that shows a shared link expects. */
export const SHARE_CARD_SIZE = { width: 1200, height: 630 };

const FONTS = join(process.cwd(), "src/features/site/share-card/fonts");

/** The faint ring the photo has on the page. */
const RING = "0 0 0 2px rgba(255,255,255,0.15)";

/** The photo's width, and the height of its middle, where the two lines run. */
const PHOTO = 220;
const Y = 210;

/** The Experience graph's main line and its first lane (--branch-main and --branch-orange in globals.css). */
const BLUE = "#58a6ff";
const ORANGE = "#f0883e";
const STROKE = 6;

/** A heartbeat, out of the left edge and into the photo: a small rise, the beat itself, a wider rise. */
const HEARTBEAT = [
  `M 0 ${Y} H 112`,
  `C 124 ${Y} 130 ${Y - 20} 142 ${Y - 20} C 154 ${Y - 20} 160 ${Y} 172 ${Y}`,
  `H 206 L 222 ${Y + 34} L 254 ${Y - 86} L 288 ${Y + 81} L 310 ${Y}`,
  `H 334 C 350 ${Y} 356 ${Y - 30} 372 ${Y - 30} C 388 ${Y - 30} 394 ${Y} 410 ${Y}`,
  "H 466",
].join(" ");

/** Out of the photo to the right, a git branch: it leaves at one node, rises, and comes back at the next. */
const BRANCH_FROM = 792;
const BRANCH_TO = 1009;
const BRANCH = `M ${BRANCH_FROM} ${Y} C 834 ${Y} 830 ${Y - 79} 866 ${Y - 79} H 944 C 980 ${Y - 79} 970 ${Y} ${BRANCH_TO} ${Y}`;

/** What the card says, for the people who cannot see it. */
export function shareCardAlt(locale: Locale): string {
  return `${PROFILE.name[locale]}${locale === "ja" ? "：" : ": "}${PROFILE.headline[locale].join(" ")}`;
}

/** Both lines, drawn behind the photo; the same in either language. */
function lines() {
  const line = { fill: "none", strokeWidth: STROKE, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <svg
      width={SHARE_CARD_SIZE.width}
      height={SHARE_CARD_SIZE.height}
      viewBox={`0 0 ${SHARE_CARD_SIZE.width} ${SHARE_CARD_SIZE.height}`}
      style={{ position: "absolute", left: 0, top: 0 }}
    >
      <defs>
        {/* The heartbeat comes in faint from the edge. */}
        <linearGradient id="in" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="150" y2="0">
          <stop offset="0" stopColor={BLUE} stopOpacity="0.2" />
          <stop offset="1" stopColor={BLUE} />
        </linearGradient>
      </defs>
      <path d={HEARTBEAT} stroke="url(#in)" {...line} />
      <path d={`M 734 ${Y} H ${BRANCH_TO}`} stroke={ORANGE} {...line} />
      <path d={BRANCH} stroke={ORANGE} {...line} />
      <circle cx={BRANCH_FROM} cy={Y} r={13} fill="#000" stroke={ORANGE} strokeWidth={5} />
      <circle cx={BRANCH_TO} cy={Y} r={16} fill="#000" stroke={ORANGE} strokeWidth={5} />
      <circle cx={BRANCH_TO} cy={Y} r={6} fill={ORANGE} />
      {/* What comes next: the site's dotted line ahead of the newest node. */}
      <path d={`M 1040 ${Y} H ${SHARE_CARD_SIZE.width}`} stroke={ORANGE} strokeDasharray="0 16" opacity={0.6} {...line} />
    </svg>
  );
}

/**
 * The picture a link to the site shows where it is shared (Open Graph): the round photo in the middle, a
 * heartbeat running into it from the left and a git branch running out of it to the right (medicine and
 * engineering), with the name and the headline centred below, white on black. Everything that matters sits
 * in the middle, so a chat that crops the picture to a square still shows the face and the name. Made once,
 * at build time, from the fonts beside this file (Geist; Noto Sans JP for Japanese, see glyphs.ts).
 */
export async function shareCard(locale: Locale): Promise<ImageResponse> {
  const ja = locale === "ja";
  const [photo, regular, bold] = await Promise.all([
    PROFILE.photo ? readFile(join(process.cwd(), "public", PROFILE.photo)) : null,
    readFile(join(FONTS, ja ? "NotoSansJP-Regular.woff" : "Geist-Regular.woff")),
    readFile(join(FONTS, ja ? "NotoSansJP-Bold.woff" : "Geist-SemiBold.woff")),
  ]);
  const sans = ja ? "Noto Sans JP" : "Geist";

  return new ImageResponse(
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        paddingTop: Y - PHOTO / 2,
        background: "#000",
        color: "#fafafa",
        fontFamily: sans,
      }}
    >
      {lines()}
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element -- drawn into a picture, not a page
        <img
          src={`data:image/jpeg;base64,${photo.toString("base64")}`}
          alt=""
          width={PHOTO}
          height={PHOTO}
          style={{ borderRadius: PHOTO / 2, objectFit: "cover", boxShadow: RING }}
        />
      ) : (
        <div
          style={{
            width: PHOTO,
            height: PHOTO,
            borderRadius: PHOTO / 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(255,255,255,0.1)",
            boxShadow: RING,
            fontSize: 72,
          }}
        >
          {PROFILE.initials}
        </div>
      )}
      <div style={{ marginTop: 44, fontSize: 84, lineHeight: "92px", fontWeight: ja ? 700 : 600, letterSpacing: "-0.02em" }}>
        {PROFILE.name[locale]}
      </div>
      {PROFILE.headline[locale].map((line) => (
        <div key={line} style={{ marginTop: 22, fontSize: 44, lineHeight: "56px", color: "#a1a1aa" }}>
          {line}
        </div>
      ))}
    </div>,
    {
      ...SHARE_CARD_SIZE,
      fonts: [
        { name: sans, data: regular, weight: 400, style: "normal" },
        { name: sans, data: bold, weight: ja ? 700 : 600, style: "normal" },
      ],
    },
  );
}
