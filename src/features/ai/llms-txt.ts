import { localePath } from "@/features/i18n/locale";
import { MESSAGES } from "@/features/i18n/messages";
import { PROFILE } from "@/features/profile/profile";
import { ARTICLES, EXPERIENCE, WORK, published } from "@/features/sections/content";
import { jobPeriod, jobsByDate, schoolsByDate, schoolWhen } from "@/features/sections/experience";
import { siteUrl } from "@/features/site/site";

import { profileFacts } from "./facts";

/** /llms.txt (llmstxt.org): the profile as Markdown for language models, in English. Drafts are left out. */
export function buildLlmsTxt(): string {
  const work = published(WORK);
  const articles = published(ARTICLES);
  const t = MESSAGES.en.experience;
  const lines = [
    `# ${PROFILE.name.en}`,
    "",
    `> ${PROFILE.summary.en}`,
    "",
    ...profileFacts("en").map((fact) => `- ${fact.label}: ${fact.value}`),
    "",
    "## Experience",
    "",
    ...jobsByDate(EXPERIENCE).flatMap((job) => {
      const about = [job.team && t.team(job.team.en), job.tech.join(", ")].filter(Boolean).join("; ");
      return [`- ${jobPeriod(job, "en")}: ${job.role.en}, ${job.org.en} (${about})`, ...job.points.en.map((point) => `  - ${point}`)];
    }),
    "",
    "## Education",
    "",
    ...schoolsByDate(EXPERIENCE).map((school) => `- ${schoolWhen(school, "en")}: ${school.name.en} (${school.detail.en})`),
    "",
    "## Work",
    "",
    ...work.map((entry) => {
      const title = entry.href ? `[${entry.title.en}](${entry.href})` : entry.title.en;
      const about = [`${entry.meta.en} · ${entry.year}`, entry.award?.en, entry.alsoWon?.en, entry.tech.join(", ")];
      return `- ${title} (${about.filter(Boolean).join("; ")}): ${entry.summary.en}`;
    }),
  ];
  if (articles.length > 0) {
    lines.push(
      "",
      "## Articles",
      "",
      ...articles.map((entry) => {
        const about = [entry.kind.en, entry.outlet.en, entry.date, entry.lang === "ja" ? "in Japanese" : undefined];
        return `- [${entry.title}](${entry.href}): ${about.filter(Boolean).join(", ")}`;
      }),
    );
  }
  lines.push(
    "",
    "## Contact",
    "",
    `- Email: ${PROFILE.email}`,
    `- [Résumé](${PROFILE.resume}): a PDF`,
    "",
    "## Pages",
    "",
    `- [Profile for AI and search](${siteUrl(localePath("en", "/ai"))}): these facts as a web page`,
    `- [日本語のプロフィール](${siteUrl(localePath("ja", "/ai"))}): the same in Japanese`,
    `- [Home](${siteUrl("/")}): experience, work and articles`,
    "",
    "## Elsewhere",
    "",
    ...PROFILE.links.map((link) => `- [${link.label}](${link.href})`),
    "",
    `Last updated: ${PROFILE.updated}`,
    "",
  );
  return lines.join("\n");
}
