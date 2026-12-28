import { Header, Reveals, CopyEmail } from "./Controls";
import {
  ArrowRight,
  ArrowDown,
  ArrowDownRight,
  ArrowUpRight,
  ArrowUp,
  PanelsTopLeft,
  ShoppingBag,
  AppWindow,
  Compass,
  PenTool,
  CodeXml,
  PackageCheck,
} from "lucide-react";
import { projects, translate, email, type Project, type Props } from "./data";
import { origin } from "./seo";
import { ArcticCanvas } from "./ArcticCanvas";
import { Contours } from "./Contours";
import { Showcase } from "./Showcase";

const instagram = "https://www.instagram.com/arcticwebworks/";

export function Contact({ lang }: Props) {
  const t = translate(lang);
  return (
    <footer id="contact" tabIndex={-1}>
      <div className="cavern" aria-hidden="true">
        <img
          className="cave"
          src="/cave.webp"
          width="1860"
          height="846"
          alt=""
          loading="lazy"
        />
        <ArcticCanvas scene="cavern" />
      </div>
      <div className="wrap">
        <h2>
          {t("Tell us about", "Розкажіть нам")}
          <br />
          {t("your project.", "про проєкт.")}
        </h2>
        <div className="email flex items-center">
          <a className="pill secondary" href={"mailto:" + email}>
            {email} <ArrowUpRight />
          </a>
          <CopyEmail lang={lang} />
        </div>
        <a
          className="social pill secondary"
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
        <details className="privacy">
          <summary>{t("Privacy", "Конфіденційність")}</summary>
          <p>
            {t(
              "Arctic Studio is an independent portfolio operated in Ukraine. Vercel hosts the site and processes IP addresses, requested URLs, timestamps and browser information to deliver and protect it. Technical log retention depends on the hosting settings. The site uses no advertising trackers. Demo entries stay in page memory until cleared or reloaded.",
              "Arctic Studio — приватне портфоліо розробника з України. Для роботи та захисту сайту хостинг Vercel обробляє IP-адреси, адреси запитаних сторінок, час і відомості про браузер. Строк зберігання технічних журналів залежить від налаштувань хостингу. Рекламних трекерів немає. Введені в демо дані залишаються в пам’яті сторінки до очищення або перезавантаження.",
            )}
          </p>
          <p>
            {t(
              "If you contact me via Gmail or Instagram, I use your name, contact details, messages and attachments to reply and discuss your project. Google or Meta processes the conversation. These providers and Vercel may process data outside Ukraine. External websites apply their own policies.",
              "Якщо ви пишете мені через Gmail чи Instagram, я використовую ваше ім’я, контакти, повідомлення та вкладення для відповіді й обговорення проєкту. Листування обробляє Google або Meta. Ці компанії та Vercel можуть обробляти дані за межами України. Зовнішні сайти мають власні правила.",
            )}
          </p>
          <p>
            {t(
              "For information about your data, access, correction, deletion or objections, email ",
              "Щоб дізнатися про свої дані, отримати доступ, виправити чи видалити їх або заперечити проти обробки, напишіть на ",
            )}
            <a href={"mailto:" + email}>{email}</a>.{" "}
            {t(
              "You can also contact the Ukrainian Parliament Commissioner for Human Rights or a court.",
              "Ви також можете звернутися до Уповноваженого Верховної Ради України з прав людини або до суду.",
            )}
          </p>
        </details>
        <div className="foot flex items-center justify-between">
          <a href={lang === "uk" ? "/ua" : "/"} className="brand">
            <img src="/mark.svg" width="36" height="30" alt="" />
            Arctic Studio
          </a>
          <a className="pill secondary" href="#top">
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
      t("Business websites", "Сайти для бізнесу"),
      t(
        "We build responsive websites that clearly present your business, services and contact details.",
        "Створюємо адаптивні сайти, які зрозуміло представляють ваш бізнес, послуги та контакти.",
      ),
    ],
    [
      ShoppingBag,
      t("Menus and catalogs", "Меню та каталоги"),
      t(
        "We present your products or menu in a clear catalog with a direct way for customers to get in touch.",
        "Створюємо зручні меню й каталоги товарів, де клієнти можуть переглянути асортимент і звернутися до вас напряму.",
      ),
    ],
    [
      AppWindow,
      t("Portfolios and galleries", "Портфоліо та галереї"),
      t(
        "We showcase your work through carefully designed galleries, project pages and visual case studies.",
        "Презентуємо ваші роботи через продумані галереї, сторінки проєктів і візуальні кейси.",
      ),
    ],
  ] as const;
  const steps = [
    [
      Compass,
      t("Discover", "Знайомство"),
      t(
        "We identify what visitors need to do and agree on the features your site needs.",
        "З’ясовуємо, що відвідувачі мають зробити на сайті, і погоджуємо з вами потрібні функції.",
      ),
    ],
    [
      PenTool,
      t("Design", "Дизайн"),
      t(
        "We map the steps from arrival to action, then review the layouts with you on mobile and desktop.",
        "Продумуємо шлях від першої сторінки до цільової дії. Разом переглядаємо макети для телефона й комп’ютера.",
      ),
    ],
    [
      CodeXml,
      t("Develop", "Розробка"),
      t(
        "We build responsive pages, add links to your contact channels and test how the site works.",
        "Створюємо адаптивні сторінки, додаємо посилання на ваші канали зв’язку й перевіряємо роботу сайту.",
      ),
    ],
    [
      PackageCheck,
      t("Handoff", "Передача проєкту"),
      t(
        "We test the main user flows, review the finished site with you and hand over the completed project.",
        "Перевіряємо основні сценарії роботи сайту, показуємо вам результат і передаємо готовий проєкт.",
      ),
    ],
  ] as const;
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
        <section className="hero terrain">
          <div className="wrap intro">
            <h1 lang="en">Arctic Studio</h1>
            <p>
              {t(
                "We design and build business websites, portfolios, menus and catalogs.",
                "Створюємо сайти для бізнесу, портфоліо, онлайн-меню та каталоги.",
              )}
            </p>
            <div className="actions">
              <a className="pill solid" href="#work">
                {t("View our work", "Наші роботи")} <ArrowDownRight size={19} />
              </a>
            </div>
          </div>
          <div className="scene" aria-hidden="true">
            <picture>
              <source
                media="(max-aspect-ratio: 66/100)"
                srcSet="/arch-phone.webp"
              />
              <source
                media="(max-aspect-ratio: 11/10)"
                srcSet="/arch-tablet.webp"
              />
              <source
                media="(max-aspect-ratio: 31/20)"
                srcSet="/arch-laptop.webp"
              />
              <img
                className="scenery"
                src="/arch-wide.webp"
                width="2200"
                height="1000"
                fetchPriority="high"
                alt=""
              />
            </picture>
            <ArcticCanvas scene="fjord" />
          </div>
          <div className="wrap rail">
            <a href="#work" className="explore pill secondary">
              <ArrowDown size={17} />
              {t("Scroll to explore", "Гортайте далі")}
            </a>
            <a className="rail-contact pill secondary" href="#contact">
              {t("Start a project", "Обговорити проєкт")}{" "}
              <ArrowUpRight size={17} />
            </a>
          </div>
        </section>
        <section id="work" tabIndex={-1} className="section">
          <Contours name="shelf" />
          <div className="work-title">
            <h2>{t("Selected work", "Вибрані роботи")}</h2>
            <p>{t("Websites and demos", "Сайти й демо")}</p>
          </div>
          <div className="showreel">
            {sites.map((p) => (
              <ProjectCard key={p.slug} project={p} lang={lang} />
            ))}
          </div>
          <div className="work-title concepts">
            <h2>{t("Design concepts", "Дизайн-концепти")}</h2>
            <p>{t("Interactive demos", "Інтерактивні демо")}</p>
          </div>
          <div className="gallery">
            {concepts.map((p) => (
              <ProjectCard key={p.slug} project={p} lang={lang} />
            ))}
          </div>
        </section>
        <section id="services" className="terrain" tabIndex={-1}>
          <Contours name="coast" />
          <div className="wrap section split">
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
                <div key={name} className="service flex">
                  <Icon />
                  <div>
                    <h3>{name}</h3>
                    <p>{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section id="process" tabIndex={-1}>
          <Contours name="sound" />
          <div className="wrap section process">
            <div className="process-view">
              <h2>{t("Our process", "Як ми працюємо")}</h2>
              <div className="glacier" aria-hidden="true">
                <img
                  src="/glacier.webp"
                  width="1240"
                  height="832"
                  loading="lazy"
                  alt=""
                />
                <ArcticCanvas scene="glacier" />
              </div>
            </div>
            <ol className="steps">
              {steps.map(([Icon, name, desc], i) => (
                <li key={name}>
                  <Icon aria-hidden="true" />
                  <h3>{name}</h3>
                  <span aria-hidden="true">0{i + 1}</span>
                  <p>{desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
      <Contact lang={lang} />
      <Reveals />
    </div>
  );
}

function ProjectCard({ project, lang }: Props & { project: Project }) {
  const t = translate(lang);
  const concept = project.kind === "concept";
  return (
    <article className={concept ? "work-card" : "work-card published"}>
      <a href={t("", "/ua") + "/work/" + project.slug} className="project">
        <div
          className={
            project.kind === "featured" ? "tile featured reveal" : "tile reveal"
          }
          aria-hidden="true"
        >
          <Showcase lang={lang} project={project} />
        </div>
        <div className="caption flex items-center">
          <div>
            <h3>{project.name}</h3>
            <p>{project.category}</p>
          </div>
          {!concept && (
            <span className="case-arrow">
              <ArrowRight aria-hidden="true" />
            </span>
          )}
        </div>
        <div className="summary">
          <p>{concept ? project.desc : project.brief}</p>
          {concept ? (
            <span className="pill secondary">
              {t("Open demo", "Відкрити демо")}{" "}
              <ArrowRight size={18} aria-hidden="true" />
            </span>
          ) : (
            <ul aria-label={t("Technologies", "Технології")}>
              {project.stack.map((tool) => (
                <li key={tool}>{tool}</li>
              ))}
            </ul>
          )}
        </div>
      </a>
      {!concept && (
        <a
          className="live pill solid"
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {project.kind === "featured"
            ? t("Open demo", "Відкрити демо")
            : t("View live website", "Відкрити сайт")}
          <span className="sr-only">
            {" "}
            {project.name}
            {t(" in a new tab", " у новій вкладці")}
          </span>
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      )}
    </article>
  );
}
