export type Locale = "en" | "uk";
export type Props = { lang: Locale };
export function translate(lang: Locale) {
  return (en: string, uk: string) => (lang === "en" ? en : uk);
}
export const email = "arcticstudio38@gmail.com";
type BaseProject = {
  slug: string;
  name: string;
  category: string;
  desc: string;
};
export type Project = BaseProject &
  (
    | { kind: "concept" }
    | {
        kind: "featured" | "website";
        url: string;
        brief: string;
        stack: string[];
        desktop: string;
        mobile: string;
        alt: string;
      }
  );
export function projectLabel(p: Project, lang: Locale) {
  const t = translate(lang);
  switch (p.kind) {
    case "concept":
      return t("Concept", "Концепт");
    case "featured":
      return t("Featured", "Головний проєкт");
    case "website":
      return t("Website", "Сайт");
  }
}
export function projects(lang: Locale): Project[] {
  const t = translate(lang);
  return [
    {
      slug: "family-pizza-sushi",
      kind: "featured",
      url: "https://family-pizza-sushi.vercel.app/",
      stack: ["Node.js", "PostgreSQL", "Vercel Functions", "Telegram Bot API"],
      brief: t(
        "One menu for the website and Telegram Mini App. Guests can track their orders via a tracking link.",
        "Спільне меню для сайту й мінізастосунку в Telegram. Гості відстежують замовлення за посиланням.",
      ),
      desktop: "/family.webp",
      mobile: "/phone.webp",
      alt: t(
        "Family Pizza Sushi storefront in Ukrainian with a menu link and shopping cart",
        "Головна сторінка Family Pizza Sushi з переходом до меню й кошиком",
      ),
      name: "Family Pizza Sushi",
      category: t(
        "Restaurant · Online ordering",
        "Ресторан · Онлайн-замовлення",
      ),
      desc: t(
        "Customers order from the website or a Telegram Mini App. Both use the same menu and order database. Staff update delivery fees and order status in Telegram, and customers can follow each update through a tracking link.",
        "Сайт і мінізастосунок у Telegram мають спільне меню та базу замовлень. Персонал вказує вартість доставки й оновлює статус у Telegram, а гості відстежують замовлення за посиланням.",
      ),
    },
    {
      kind: "website",
      slug: "simply-chocolate",
      name: "Simply Chocolate",
      url: "https://simplychocolate.vercel.app/",
      category: t("Food · Product showcase", "Шоколад · Каталог продукції"),
      stack: ["HTML", "CSS", "Vercel"],
      brief: t(
        "A single page where visitors can explore the chocolate collection, see the ingredients and learn how it’s made.",
        "На одній сторінці можна переглянути асортимент шоколаду, дізнатися про склад і етапи виробництва.",
      ),
      desktop: "/simply-chocolate.webp",
      mobile: "/simply-chocolate-mobile.webp",
      alt: t(
        "Simply Chocolate homepage with dark chocolate and cocoa beans",
        "Головна сторінка Simply Chocolate з темним шоколадом і какао-бобами",
      ),
      desc: t(
        "A single-page product site that brings ingredients, production and the chocolate collection together. Responsive images keep the chocolate in frame as the layout changes from desktop to phone.",
        "На одній сторінці зібрано склад, етапи виробництва й асортимент шоколаду. Завдяки адаптивним зображенням продукт залишається в кадрі і на комп’ютері, і на телефоні.",
      ),
    },
    {
      kind: "website",
      slug: "yachtjet",
      name: "YachtJet",
      url: "https://yachtjetportfolio.vercel.app/",
      category: t("Yacht rental · Fleet catalog", "Оренда яхт · Каталог"),
      stack: ["HTML", "CSS", "Vite", "PostCSS"],
      brief: t(
        "Visitors can compare yacht lengths, guest capacity and other specifications, even on a phone.",
        "У каталозі зручно порівнювати довжину яхт, кількість місць та інші характеристики навіть із телефона.",
      ),
      desktop: "/yachtjet.webp",
      mobile: "/yachtjet-mobile.webp",
      alt: t(
        "YachtJet rental homepage with an overhead view of a yacht",
        "Сторінка оренди YachtJet з видом на яхту згори",
      ),
      desc: t(
        "A yacht rental catalog designed for comparison. Each listing presents the same specifications in the same order, so visitors can compare length, capacity and other details on a small screen.",
        "Каталог оренди яхт зі зручною структурою для порівняння. Довжина, місткість та інші характеристики розташовані в однаковому порядку в кожній картці, тож їх легко зіставити навіть на телефоні.",
      ),
    },
    {
      kind: "concept",
      slug: "forma",
      name: "Forma",
      category: t("Architecture · Portfolio", "Архітектура · Портфоліо"),
      desc: t(
        "An architecture portfolio that gives each building a full screen. Switch between the courtyard and a close-up to explore the materials.",
        "Архітектурне портфоліо з повноекранними світлинами. Перемикайтеся між загальним планом подвір’я та деталями оздоблення.",
      ),
    },
    {
      kind: "concept",
      slug: "velocity",
      name: "Velocity",
      category: t("Automotive · Detailing", "Авто · Детейлінг"),
      desc: t(
        "A detailing studio website with a service selector. Compare the steps involved in caring for the paintwork and the interior.",
        "Сайт студії детейлінгу з вибором послуг. Порівняйте етапи догляду за кузовом і салоном.",
      ),
    },
    {
      kind: "concept",
      slug: "aurea",
      name: "Aurea",
      category: t("Jewelry · E-commerce", "Прикраси · Інтернет-магазин"),
      desc: t(
        "A jewelry storefront with a compact shopping bag. Choose a finish and add the earrings to see the bag update.",
        "Магазин прикрас із компактним кошиком. Виберіть покриття й додайте сережки до кошика.",
      ),
    },
    {
      kind: "concept",
      slug: "pulse",
      name: "Pulse",
      category: t(
        "Fitness · Personal training",
        "Фітнес · Персональні тренування",
      ),
      desc: t(
        "A training site that helps visitors build a session around the time they have. Choose a duration to see the workout change.",
        "Сайт персональних тренувань для людей з різним графіком. Виберіть тривалість і перегляньте відповідний план заняття.",
      ),
    },
    {
      kind: "concept",
      slug: "haven",
      name: "Haven",
      category: t("Real estate · Property search", "Нерухомість · Пошук житла"),
      desc: t(
        "A property finder with a short list of sample homes. Filter by feature and save your favorites for the current visit.",
        "Пошук житла на прикладі кількох будинків. Фільтруйте їх за зручностями й додавайте до обраного на час перегляду.",
      ),
    },
    {
      kind: "concept",
      slug: "orbit",
      name: "Orbit",
      category: t("SaaS · Productivity", "SaaS · Продуктивність"),
      desc: t(
        "A task dashboard for planning the day. Add a task or check one off to see the progress chart update.",
        "Панель для планування дня. Додайте завдання або позначте його виконаним, щоб побачити зміни на діаграмі.",
      ),
    },
  ];
}
export const isConcept = (p: Project) => p.kind === "concept";
export function links(lang: Locale) {
  const t = translate(lang);
  return [
    ["work", t("Work", "Роботи")],
    ["services", t("Services", "Послуги")],
    ["process", t("Process", "Процес")],
    ["contact", t("Contact", "Контакти")],
  ];
}
