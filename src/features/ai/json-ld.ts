import { localePath, type Locale } from "@/features/i18n/locale";
import { PROFILE } from "@/features/profile/profile";
import { siteUrl } from "@/features/site/site";

import { namesFor } from "./facts";

/**
 * schema.org data for a page about Gen: a ProfilePage whose main entity is the Person. Every page
 * shares one Person id, so search engines read the English and Japanese pages as the same person.
 */
export function profileJsonLd(locale: Locale, path: `/${string}` = "/") {
  const [name, ...alternateName] = namesFor(locale);
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: siteUrl(localePath(locale, path)),
    inLanguage: locale,
    dateModified: PROFILE.updated,
    mainEntity: {
      "@type": "Person",
      "@id": siteUrl("/#person"),
      name,
      alternateName,
      description: PROFILE.summary[locale],
      url: siteUrl(localePath(locale, "/")),
      ...(PROFILE.photo && { image: siteUrl(PROFILE.photo) }),
      affiliation: {
        "@type": "CollegeOrUniversity",
        name: PROFILE.affiliation.name[locale],
        url: PROFILE.affiliation.url,
      },
      email: PROFILE.email,
      knowsAbout: PROFILE.interests[locale],
      sameAs: PROFILE.links.map((link) => link.href),
    },
  };
}
