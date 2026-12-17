import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Contact } from "./Home";
import { Header } from "./Controls";
import { Demo } from "./Showcase";
import {
  projects,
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
  return {
    title:
      p.name + (isConcept(p) ? translate(lang)(" concept", " — концепт") : ""),
    description: p.desc,
  };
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
      <main id="main" className="case wrap">
        <a className="back" href={t("/#work", "/ua#work")}>
          <ArrowLeft size={18} />
          {t("All work", "Усі роботи")}
        </a>
        <div className="caseTitle">
          <div>
            <p className="eyebrow">
              {isConcept(p)
                ? t("Concept project", "Концептуальний проєкт")
                : t("Featured project", "Головний проєкт")}{" "}
              · {p.category}
            </p>
            <h1>{p.name}</h1>
          </div>
          <p>{p.desc}</p>
        </div>
        <Demo lang={lang} project={p} />
        <a className="next" href={t("", "/ua") + "/work/" + next.slug}>
          {t("Next project", "Наступний проєкт")} · {next.name}
          <ArrowRight />
        </a>
      </main>
      <Contact lang={lang} />
    </div>
  );
}
