import { Header, Reveals, CopyEmail } from "./Controls";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowUp,
  PanelsTopLeft,
  ShoppingBag,
  AppWindow,
} from "lucide-react";
import { projects, translate, projectLabel, email, type Props } from "./data";
import { Showcase } from "./Showcase";

export function Contact({ lang }: Props) {
  const t = translate(lang);
  return (
    <footer id="contact">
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
          href="https://www.instagram.com/arcticwebworks/"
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
                "We build websites and web apps, from the first screen to the APIs and databases behind it.",
                "Ми створюємо сайти й вебзастосунки — від інтерфейсу до API та баз даних.",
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
            <img
              className="scenery"
              src="/ice.webp"
              fetchPriority="high"
              alt=""
            />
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
        <section id="work" className="wrap section">
          <h2>
            {t("Selected work", "Вибрані роботи")}
            <sup>{String(all.length).padStart(2, "0")}</sup>
          </h2>
          <div className="gallery grid md:grid-cols-2">
            {all.map((p) => (
              <a
                href={t("", "/ua") + "/work/" + p.slug}
                className={
                  "project reveal " +
                  (p.kind === "featured" ? "md:col-span-2 featured" : "")
                }
                key={p.slug}
              >
                <div className="tile" aria-hidden="true">
                  <Showcase lang={lang} project={p} />
                </div>
                <div className="caption flex items-center">
                  <div>
                    <h3>{p.name}</h3>
                    <p>{p.category}</p>
                  </div>
                  <span>{projectLabel(p, lang)}</span>
                  <ArrowUpRight />
                </div>
              </a>
            ))}
          </div>
        </section>
        <section className="wrap section split" id="services">
          <h2>{t("Services", "Послуги")}</h2>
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
        <section className="wrap section" id="process">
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
