import type { Metadata } from "next";
import { headers } from "next/headers";
import type { Locale } from "./site-data";

async function requestBaseUrl() {
  const headerList = await headers();
  const host = (headerList.get("x-forwarded-host") ?? headerList.get("host") ?? "localhost:3000").split(",")[0].trim();
  const forwardedProtocol = headerList.get("x-forwarded-proto")?.split(",")[0].trim();
  const protocol = forwardedProtocol || (host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https");
  return new URL(`${protocol}://${host}`);
}

export async function buildSiteMetadata(locale: Locale): Promise<Metadata> {
  const base = await requestBaseUrl();
  const isArabic = locale === "ar";
  const path = isArabic ? "/" : "/en";
  const title = isArabic ? "مجموعة الريام | من الأساس إلى التفاصيل" : "Al Riam Group | From foundations to every detail";
  const description = isArabic
    ? "مجموعة عراقية تجمع ست شركات متخصصة في المقاولات والبناء والديكور والتقنية والتنظيف وتنسيق المساحات الخضراء."
    : "An Iraqi group bringing six specialist companies together across contracting, construction, interiors, technology, cleaning and green-space styling.";
  const socialDescription = isArabic
    ? "ست شركات متخصصة. رؤية واحدة تُكمل المكان."
    : "Six specialist companies. One vision for every part of the place.";
  const socialImage = new URL("/og.png", base).toString();

  return {
    metadataBase: base,
    title: { absolute: title },
    description,
    alternates: {
      canonical: new URL(path, base).toString(),
      languages: { ar: new URL("/", base).toString(), en: new URL("/en", base).toString() },
    },
    openGraph: {
      type: "website",
      url: new URL(path, base).toString(),
      siteName: "Al Riam Group",
      locale: isArabic ? "ar_IQ" : "en_US",
      alternateLocale: [isArabic ? "en_US" : "ar_IQ"],
      title,
      description: socialDescription,
      images: [{ url: socialImage, width: 1200, height: 630, alt: isArabic ? "مجموعة الريام — من الأساس إلى التفاصيل" : "Al Riam Group — From foundations to every detail" }],
    },
    twitter: { card: "summary_large_image", title, description: socialDescription, images: [socialImage] },
  };
}
