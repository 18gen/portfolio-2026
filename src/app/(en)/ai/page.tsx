import { AiProfilePage } from "@/features/ai/components/ai-profile-page";
import { MESSAGES } from "@/features/i18n/messages";
import { pageMetadata } from "@/features/site/metadata";

const t = MESSAGES.en.aiPage;

export const generateMetadata = pageMetadata("en", "/ai", { title: t.title, description: t.description });

export default function AiProfile() {
  return <AiProfilePage locale="en" />;
}
