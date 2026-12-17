import { AiProfilePage } from "@/features/ai/components/ai-profile-page";
import { MESSAGES } from "@/features/i18n/messages";
import { pageMetadata } from "@/features/site/metadata";

const t = MESSAGES.ja.aiPage;

export const generateMetadata = pageMetadata("ja", "/ai", { title: t.title, description: t.description });

export default function JapaneseAiProfile() {
  return <AiProfilePage locale="ja" />;
}
