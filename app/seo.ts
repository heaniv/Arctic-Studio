import type { Metadata } from "next";
import { translate, type Locale } from "./data";

export const origin = "https://www.arcticstudio.space";

export function urls(slug?: string) {
  const path = slug ? "/work/" + slug : "";
  return { en: origin + (path || "/"), uk: origin + "/ua" + path };
}

export function pageMetadata(
  lang: Locale,
  title: string,
  description: string,
  slug?: string,
): Metadata {
  const languages = urls(slug);
  const url = languages[lang];
  const images = [
    {
      url: origin + "/brand/arctic-studio-instagram.png",
      width: 1080,
      height: 1080,
      alt: "Arctic Studio",
    },
  ];
  return {
    title,
    description,
    icons: { icon: "/mark.svg" },
    alternates: {
      canonical: url,
      languages: { ...languages, "x-default": languages.en },
    },
    openGraph: {
      title,
      description,
      siteName: "Arctic Studio",
      url,
      type: "website",
      locale: translate(lang)("en_US", "uk_UA"),
      images,
    },
    twitter: { card: "summary", title, description, images },
  };
}
