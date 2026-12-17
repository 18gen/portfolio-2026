import { SHARE_CARD_SIZE, shareCard, shareCardAlt } from "@/features/site/share-card/share-card";

export const alt = shareCardAlt("ja");
export const size = SHARE_CARD_SIZE;
export const contentType = "image/png";

export default function Image() {
  return shareCard("ja");
}
