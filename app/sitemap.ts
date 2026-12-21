import type { MetadataRoute } from "next";
import { projects } from "./data";
import { urls } from "./seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [urls(), ...projects("en").map((p) => urls(p.slug))].flatMap(
    (languages) =>
      Object.values(languages).map((url) => ({
        url,
        alternates: { languages },
      })),
  );
}
