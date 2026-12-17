import { BioPage } from "@/features/bio/components/bio-page";
import { MESSAGES } from "@/features/i18n/messages";
import { pageMetadata } from "@/features/site/metadata";

// Still being built: kept out of search results, the sitemap and llms.txt.
export const generateMetadata = pageMetadata("en", "/bio", { title: MESSAGES.en.bio.section, robots: { index: false, follow: false } });

export default function Bio() {
  return <BioPage locale="en" />;
}
