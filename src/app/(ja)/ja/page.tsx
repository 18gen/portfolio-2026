import { pageMetadata } from "@/features/site/metadata";
import { HomePage } from "@/features/site/home-page";

export const generateMetadata = pageMetadata("ja", "/");

export default function JapaneseHome() {
  return <HomePage locale="ja" />;
}
