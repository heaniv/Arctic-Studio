import { Header, Landscape, Reveals, CopyEmail } from "./Controls";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowUp,
  PanelsTopLeft,
  ShoppingBag,
  AppWindow,
} from "lucide-react";
import { projects, translate, email, type Props } from "./data";
import { Showcase } from "./Showcase";

export function Contact({ lang }: Props) {
  const t = translate(lang);
  return (
    <footer id="contact">
      <div className="wrap">
        <p className="eyebrow">{t("Contact", "Контакти")}</p>
        <h2>{t("Let’s build something.", "Створімо сайт разом.")}</h2>
        <div className="email flex items-center">
          <a href={"mailto:" + email}>
            {email} <ArrowUpRight />
          </a>
          <CopyEmail lang={lang} />
        </div>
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
        "Landing pages, portfolios and business websites that guide visitors from a first impression to an inquiry.",
        "Лендинги, портфоліо та сайти компаній, які ведуть від першого знайомства до звернення.",
      ),
    ],
    [
      ShoppingBag,
      t("Online stores", "Інтернет-магазини"),
      t(
        "Product catalogs, carts and ordering flows that are easy to use on a phone.",
        "Каталоги товарів, кошики й оформлення замовлень, якими зручно користуватися з телефона.",
      ),
    ],
    [
      AppWindow,
      t("Web apps", "Вебзастосунки"),
      t(
        "Interactive dashboards, booking tools and custom workflows built around your day-to-day tasks.",
        "Інтерактивні панелі, інструменти бронювання та сервіси для щоденних завдань.",
      ),
    ],
  ] as const;
  const steps = [
    [
      t("Discover", "Знайомство"),
      t(
        "We discuss your goals, audience and what visitors need to do.",
        "Обговорюємо ваші цілі, аудиторію й основні дії відвідувачів.",
      ),
    ],
    [
      t("Design", "Дизайн"),
      t(
        "I map the pages and share the layout and visual direction for feedback.",
        "Планую структуру сторінок і показую макет, щоб узгодити стиль.",
      ),
    ],
    [
      t("Develop", "Розробка"),
      t(
        "I build the site and test the key interactions across screen sizes.",
        "Створюю сайт і перевіряю основні сценарії на різних екранах.",
      ),
    ],
    [
      t("Launch", "Запуск"),
      t(
        "We review the final details together, then I publish the site.",
        "Разом перевіряємо останні деталі, після чого я публікую сайт.",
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
              <span className="spark" aria-hidden="true">
                ✳
              </span>
              {t("Independent web studio", "Незалежна вебстудія")}
            </div>
            <h1>
              {t("Websites built", "Сайти для")}
              <br />
              <span>{t("with purpose.", "ваших цілей.")}</span>
            </h1>
            <p>
              {t(
                "I’m the developer behind Arctic Studio. I build fast, responsive websites and web apps.",
                "Я розробник Arctic Studio. Створюю швидкі адаптивні сайти й вебзастосунки.",
              )}
            </p>
            <div className="actions flex">
              <a className="pill solid" href="#work">
                {t("View work", "Мої роботи")} <ArrowDown size={19} />
              </a>
              <a className="pill" href="#contact">
                {t("Get in touch", "Зв’язатися")} <ArrowUpRight size={19} />
              </a>
            </div>
          </div>
          <Landscape lang={lang} />
        </section>
        <section id="work" className="wrap section">
          <h2>
            {t("Selected work", "Вибрані роботи")}
            <sup>07</sup>
          </h2>
          <div className="gallery grid md:grid-cols-2">
            {all.map((p, i) => (
              <a
                href={t("", "/ua") + "/work/" + p.slug}
                className={
                  "project reveal " + (!i ? "md:col-span-2 featured" : "")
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
                  <span>
                    {i
                      ? t("Concept", "Концепт")
                      : t("Featured", "Головний проєкт")}
                  </span>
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
          <h2>{t("My process", "Як я працюю")}</h2>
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
