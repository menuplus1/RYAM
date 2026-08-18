import { companies, type Locale, WHATSAPP_NUMBER } from "./site-data";

export function buildOrganizationSchema(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: locale === "ar" ? "مجموعة الريام" : "Al Riam Group",
    alternateName: locale === "ar" ? "Al Riam Group" : "مجموعة الريام",
    telephone: `+${WHATSAPP_NUMBER}`,
    areaServed: { "@type": "Country", name: locale === "ar" ? "العراق" : "Iraq" },
    subOrganization: companies.map((company) => ({
      "@type": "Organization",
      name: company.legalName[locale],
      alternateName: company.legalName[locale === "ar" ? "en" : "ar"],
      url: company.source,
    })),
  };
}
