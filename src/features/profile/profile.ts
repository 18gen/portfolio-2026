import type { Localized } from "@/features/i18n/locale";

export type SocialNetwork = "instagram" | "linkedin" | "github" | "facebook";

export interface SocialLink {
  network: SocialNetwork;
  label: string;
  /** The account as people know it there, under the name on hover: e.g. "@18gen". */
  account: string;
  href: string;
}

/**
 * Facts about Gen, in one place. The home page, the /ai page, the JSON-LD and llms.txt are all built
 * from this, so a change here reaches every one of them. Bump `updated` when a fact changes.
 */
export interface Profile {
  name: Localized;
  /** Reading of the Japanese name. */
  nameKana: string;
  initials: string;
  /** Two or three sentences: the page description and the first thing an assistant should say. */
  summary: Localized;
  /** One sentence to describe Gen by, offered on the /ai page. */
  oneLine: Localized;
  /** Under the name on the home page, one short line each: what Gen does, at a glance. */
  headline: Localized<readonly string[]>;
  /** Where things stand, e.g. "Now" → "Computer Science, University of Waterloo". */
  status: readonly { label: Localized; value: Localized }[];
  interests: Localized<readonly string[]>;
  affiliation: { name: Localized; url: string };
  /** Square image in /public; the initials are shown without it. */
  photo?: string;
  /** Shown on the home page and the /ai page, so recruiters can write. */
  email: string;
  /** The résumé as a PDF anyone with the link can open. */
  resume: string;
  /**
   * Its first page as a picture in /public (US Letter, 816 × 1056 or larger), shown on computers. Give a new
   * résumé's picture a new name (the month in it), so no image cache keeps showing the old one.
   */
  resumePreview: string;
  /** Work-related first, GitHub leading: the order of the icons on every screen. */
  links: readonly SocialLink[];
  /** ISO date of the last change to these facts. */
  updated: string;
}

export const PROFILE: Profile = {
  name: { en: "Gen Ichihashi", ja: "市橋 源" },
  nameKana: "いちはし げん",
  initials: "GI",
  summary: {
    en: "Gen Ichihashi studies computer science at the University of Waterloo and starts medicine at Hamamatsu University School of Medicine in April 2027, working where medicine, engineering and farming meet.",
    ja: "市橋 源（いちはし げん）。ウォータールー大学でコンピュータサイエンスを学び、2027年4月から浜松医科大学医学科に進みます。医療・工学・農業が交わるところに取り組んでいます。",
  },
  oneLine: {
    en: "Gen Ichihashi is a computer science student at the University of Waterloo who starts medicine at Hamamatsu University School of Medicine in April 2027.",
    ja: "市橋 源は、ウォータールー大学でコンピュータサイエンスを学び、2027年4月に浜松医科大学医学科へ進む学生です。",
  },
  // Two words: the timeline beside it says where and when.
  headline: {
    en: ["Medicine × Engineering"],
    ja: ["医療 × エンジニアリング"],
  },
  status: [
    {
      label: { en: "Now", ja: "現在" },
      value: { en: "Computer Science, University of Waterloo", ja: "ウォータールー大学 コンピュータサイエンス" },
    },
    {
      label: { en: "From April 2027", ja: "2027年4月から" },
      value: { en: "Medicine, Hamamatsu University School of Medicine", ja: "浜松医科大学 医学科" },
    },
  ],
  interests: {
    en: ["Medicine", "Community medicine", "AI in healthcare", "Engineering", "Farming"],
    ja: ["医療", "地域医療", "医療AI", "工学", "農業"],
  },
  affiliation: { name: { en: "University of Waterloo", ja: "ウォータールー大学" }, url: "https://uwaterloo.ca" },
  photo: "/profile.jpg",
  email: "ichihashigen@gmail.com",
  resume: "https://drive.google.com/file/d/1i6Dhdmmscaf88TFAWzoqazvFo0YGtQTs/view",
  resumePreview: "/resume-2026-12.jpg",
  links: [
    { network: "github", label: "GitHub", account: "@18gen", href: "https://github.com/18gen" },
    { network: "linkedin", label: "LinkedIn", account: "in/gen-ichihashi", href: "https://www.linkedin.com/in/gen-ichihashi/" },
    { network: "instagram", label: "Instagram", account: "@ichigen3215", href: "https://www.instagram.com/ichigen3215" },
    { network: "facebook", label: "Facebook", account: "ichihashigen", href: "https://www.facebook.com/ichihashigen" },
  ],
  updated: "2026-12-17",
};
