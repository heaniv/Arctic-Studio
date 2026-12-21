import { Header, Reveals, CopyEmail } from "./Controls";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowUp,
  PanelsTopLeft,
  ShoppingBag,
  AppWindow,
} from "lucide-react";
import {
  projects,
  translate,
  projectLabel,
  email,
  type Project,
  type Props,
} from "./data";
import { origin } from "./seo";
import { Showcase } from "./Showcase";

const instagram = "https://www.instagram.com/arcticwebworks/";

export function Contact({ lang }: Props) {
  const t = translate(lang);
  return (
    <footer id="contact" tabIndex={-1}>
      <img
        className="cave"
        src="/cave.webp"
        width="1860"
        height="846"
        alt=""
        loading="lazy"
      />
      <div className="wrap">
        <p className="eyebrow">{t("Contact", "Контакти")}</p>
        <h2>{t("Tell us about your project.", "Розкажіть нам про проєкт.")}</h2>
        <div className="email flex items-center">
          <a href={"mailto:" + email}>
            {email} <ArrowUpRight />
          </a>
          <CopyEmail lang={lang} />
        </div>
        <a
          className="social"
          href={instagram}
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg
            aria-hidden="true"
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="18" cy="6" r="1" fill="currentColor" stroke="none" />
          </svg>
          @arcticwebworks
          <ArrowUpRight size={16} aria-hidden="true" />
          <span className="sr-only">
            {t("Opens in a new tab", "Відкриється в новій вкладці")}
          </span>
        </a>
        <div className="foot flex items-center justify-between">
          <a href={lang === "uk" ? "/ua" : "/"} className="brand">
            <img src="/mark.svg" width="36" height="30" alt="" />
            Arctic Studio
          </a>
          <a href="#top">
            {t("Back to top", "Нагору")} <ArrowUp size={16} />
          </a>
        </div>
      </div>
    </footer>
  );
}

export default function Home({ lang }: Props) {
  const t = translate(lang),
    all = projects(lang);
  const sites = all.filter((p) => p.kind !== "concept");
  const concepts = all.filter((p) => p.kind === "concept");
  const studio = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Arctic Studio",
    url: origin,
    logo: origin + "/mark.svg",
    email,
    sameAs: [instagram],
  };
  const services = [
    [
      PanelsTopLeft,
      t("Custom websites", "Сайти на замовлення"),
      t(
        "We build landing pages and portfolios around what visitors need to see before they get in touch.",
        "Створюємо лендинги й портфоліо, де легко знайти приклади робіт, зрозуміти послуги та зв’язатися з вами.",
      ),
    ],
    [
      ShoppingBag,
      t("Online stores", "Інтернет-магазини"),
      t(
        "We connect the catalog and checkout to the tools you use to receive, manage and track orders.",
        "Поєднуємо каталог і кошик із сервісами, у яких ви приймаєте замовлення та оновлюєте їхній статус.",
      ),
    ],
    [
      AppWindow,
      t("Web apps", "Вебзастосунки"),
      t(
        "We build dashboards and the APIs behind them, so your team can work with the same data across tools.",
        "Створюємо вебзастосунки та серверну логіку, що поєднує інтерфейси з базами даних і зовнішніми сервісами.",
      ),
    ],
  ] as const;
  const steps = [
    [
      t("Discover", "Знайомство"),
      t(
        "We agree on the main task visitors need to complete and what the first release should include.",
        "Визначаємо головне завдання відвідувачів і погоджуємо, що ввійде до першої версії сайту.",
      ),
    ],
    [
      t("Design", "Дизайн"),
      t(
        "We map the steps from arrival to action, then review the layouts with you on mobile and desktop.",
        "Продумуємо шлях від першої сторінки до цільової дії. Разом переглядаємо макети для телефона й комп’ютера.",
      ),
    ],
    [
      t("Develop", "Розробка"),
      t(
        "We build the interface, connect the services it needs and test what happens when a request fails.",
        "Створюємо інтерфейс, підключаємо потрібні сервіси й перевіряємо, як сайт реагує на помилки запитів.",
      ),
    ],
    [
      t("Launch", "Запуск"),
      t(
        "We review the preview with you, deploy the site and check the key flows on the live domain.",
        "Разом із вами переглядаємо готовий сайт, публікуємо його й перевіряємо основні сценарії на робочому домені.",
      ),
    ],
  ];
  return (
    <div id="top">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(studio).replace(/</g, "\\u003c"),
        }}
      />
      <Header lang={lang} />
      <main id="main">
        <section className="hero">
          <div className="wrap intro">
            <div className="eyebrow">
              <svg
                className="spark"
                aria-hidden="true"
                viewBox="0 0 28 28"
                fill="none"
                focusable="false"
              >
                <path
                  d="M14 1.5v25M1.5 14h25M5.16 5.16l17.68 17.68m0-17.68L5.16 22.84"
                  stroke="currentColor"
                  strokeWidth="1.65"
                  strokeLinecap="round"
                />
              </svg>
              {t("Independent web studio", "Незалежна вебстудія")}
            </div>
            <h1>
              {t("Websites built", "Сайти для")}
              <br />
              <span>{t("with purpose.", "ваших цілей.")}</span>
            </h1>
            <p>
              {t(
                "We design and develop websites, online stores and web apps, from first sketch to launch.",
                "Створюємо сайти, інтернет-магазини й вебзастосунки від ескізу до запуску.",
              )}
            </p>
            <div className="actions flex">
              <a className="pill solid" href="#work">
                {t("View work", "Наші роботи")} <ArrowDown size={19} />
              </a>
              <a className="pill" href="#contact">
                {t("Get in touch", "Зв’язатися")} <ArrowUpRight size={19} />
              </a>
            </div>
          </div>
          <div className="scene" aria-hidden="true">
            <picture>
              <source
                type="image/avif"
                media="(max-width: 480px)"
                srcSet="/ice-mobile.avif"
                width="1000"
                height="846"
              />
              <img
                className="scenery"
                src="/ice.webp"
                width="1859"
                height="846"
                fetchPriority="high"
                alt=""
              />
            </picture>
            <div className="lights" />
          </div>
          <div className="wrap rail">
            <a href="#work" className="explore">
              <span>
                <ArrowDown size={17} />
              </span>
              {t("Scroll to explore", "Гортайте далі")}
            </a>
          </div>
        </section>
        <section id="work" tabIndex={-1} className="wrap section">
          <h2>
            {t("Selected work", "Вибрані роботи")}
            <sup>{String(sites.length).padStart(2, "0")}</sup>
          </h2>
          <div className="gallery grid md:grid-cols-2">
            {sites.map((p) => (
              <article
                key={p.slug}
                className={
                  "published reveal " +
                  (p.kind === "featured" ? "md:col-span-2 lead" : "")
                }
              >
                <ProjectLink project={p} lang={lang} />
                <div className="summary">
                  <p>{p.desc}</p>
                  <ul aria-label={t("Technologies", "Технології")}>
                    {p.stack.map((tool) => (
                      <li key={tool}>{tool}</li>
                    ))}
                  </ul>
                  <a
                    className="live"
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t("View live website", "Відкрити сайт")}
                    <span className="sr-only">
                      {p.name}
                      {t(" in a new tab", " у новій вкладці")}
                    </span>
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
          <h2 className="concept-title">
            {t("Design concepts", "Дизайн-концепти")}
            <sup>{String(concepts.length).padStart(2, "0")}</sup>
          </h2>
          <div className="gallery grid md:grid-cols-2 xl:grid-cols-3">
            {concepts.map((p) => (
              <ProjectLink key={p.slug} project={p} lang={lang} />
            ))}
          </div>
        </section>
        <section className="wrap section split" id="services" tabIndex={-1}>
          <div>
            <h2>{t("Services", "Послуги")}</h2>
            <p className="about">
              {t(
                "At Arctic Studio, we design and build the whole site. We start with what people come to do, then shape the layout, content and code around that task.",
                "В Arctic Studio ми поєднуємо дизайн і розробку. Спершу з’ясовуємо, заради чого люди приходять на сайт. Від цього залежать структура сторінок, зміст і технічні рішення.",
              )}
            </p>
          </div>
          <div>
            {services.map(([Icon, name, desc]) => (
              <div key={name} className="service reveal flex">
                <Icon />
                <div>
                  <h3>{name}</h3>
                  <p>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="wrap section" id="process" tabIndex={-1}>
          <h2>{t("Our process", "Як ми працюємо")}</h2>
          <div className="steps grid sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(([name, desc], i) => (
              <div key={name} className="reveal">
                <span>0{i + 1}</span>
                <h3>{name}</h3>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Contact lang={lang} />
      <Reveals />
    </div>
  );
}

function ProjectLink({ project, lang }: Props & { project: Project }) {
  return (
    <a
      href={translate(lang)("", "/ua") + "/work/" + project.slug}
      className={project.kind === "concept" ? "project reveal" : "project"}
    >
      <div
        className={project.kind === "featured" ? "tile featured" : "tile"}
        aria-hidden="true"
      >
        <Showcase lang={lang} project={project} />
      </div>
      <div className="caption flex items-center">
        <div>
          <h3>{project.name}</h3>
          <p>{project.category}</p>
        </div>
        <span className="sr-only">{projectLabel(project, lang)}</span>
        <ArrowUpRight aria-hidden="true" />
      </div>
    </a>
  );
}
