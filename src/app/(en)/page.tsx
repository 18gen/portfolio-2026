import { pageMetadata } from "@/features/site/metadata";
import { HomePage } from "@/features/site/home-page";

export const generateMetadata = pageMetadata("en", "/");

export default function Home() {
  return <HomePage locale="en" />;
}
