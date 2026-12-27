import { pageMetadata } from "./seo";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Contact } from "./Home";
import { Header } from "./Controls";
import { Contours } from "./Contours";
import Image from "next/image";
import { Demo, Showcase } from "./Showcase";
import {
  projects,
  projectLabel,
  translate,
  isConcept,
  type Locale,
  type Props,
} from "./data";
export type Params = { params: Promise<{ slug: string }> };
export const paths = () => projects("en").map(({ slug }) => ({ slug }));
export function projectMetadata(lang: Locale, slug: string) {
  const p = projects(lang).find((p) => p.slug === slug);
  if (!p) notFound();
  const type = isConcept(p)
    ? translate(lang)("Concept", "Концепт")
    : p.category;
  return pageMetadata(
    lang,
    p.name + " — " + type + " | Arctic Studio",
    p.desc,
    slug,
  );
}
export function ProjectPage({ lang, slug }: Props & { slug: string }) {
  const all = projects(lang),
    p = all.find((p) => p.slug === slug),
    t = translate(lang);
  if (!p) notFound();
  const next = all[(all.indexOf(p) + 1) % all.length];
  return (
    <div id="top">
      <Header lang={lang} slug={slug} />
      <main id="main" className="case wrap terrain">
        <Contours name="headland" />
        <a className="back pill secondary" href={t("/#work", "/ua#work")}>
          <ArrowLeft size={18} />
          {t("All work", "Усі роботи")}
        </a>
        <div className="caseTitle">
          <div>
            <h1>{p.name}</h1>
            <p className="case-category">
              {isConcept(p)
                ? t("Concept project", "Концептуальний проєкт")
                : projectLabel(p, lang)}{" "}
              · {p.category}
            </p>
          </div>
          <p>{p.desc}</p>
        </div>
        {p.kind !== "concept" && (
          <div className="caseLinks">
            <ul aria-label={t("Technologies", "Технології")}>
              {p.stack.map((tool) => (
                <li key={tool}>{tool}</li>
              ))}
            </ul>
            <a
              href={p.url}
              className="pill solid"
              target="_blank"
              rel="noopener noreferrer"
            >
              {p.kind === "featured"
                ? t("Open demo", "Відкрити демо")
                : t("Visit website", "Відкрити сайт")}
              <ArrowUpRight size={18} />
              <span className="sr-only">
                {t("in a new tab", "у новій вкладці")}
              </span>
            </a>
          </div>
        )}
        <Demo lang={lang} project={p} />
        <a className="next" href={t("", "/ua") + "/work/" + next.slug}>
          <span>{t("Next project", "Наступний проєкт")}</span>
          <div className="peek" inert>
            {next.kind === "concept" ? (
              <Showcase lang={lang} project={next} compact />
            ) : (
              <Image src={next.desktop} width={200} height={125} alt="" />
            )}
          </div>
          <strong>{next.name}</strong>
          <ArrowRight />
        </a>
      </main>
      <Contact lang={lang} />
    </div>
  );
}
