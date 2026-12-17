export type Locale = "en" | "uk";
export type Props = { lang: Locale };
export function translate(lang: Locale) {
  return (en: string, uk: string) => (lang === "en" ? en : uk);
}
export const email = "arcticstudio38@gmail.com";
export function projects(lang: Locale) {
  const t = translate(lang);
  return [
    {
      slug: "family-pizza-sushi",
      name: "Family Pizza Sushi",
      category: t(
        "Restaurant · Online ordering",
        "Ресторан · Онлайн-замовлення",
      ),
      desc: t(
        "A storefront for a restaurant in Bohorodchany, Ukraine. Customers can browse the menu, place an order and track it on the website or in Telegram.",
        "Сайт ресторану в Богородчанах. Гості можуть переглянути меню, оформити й відстежити замовлення на сайті або в Telegram.",
      ),
    },
    {
      slug: "forma",
      name: "Forma",
      category: t("Architecture · Portfolio", "Архітектура · Портфоліо"),
      desc: t(
        "An architecture portfolio that gives each building a full screen. Switch between the courtyard and a close-up to explore the materials.",
        "Архітектурне портфоліо з повноекранними світлинами. Перемикайтеся між загальним планом подвір’я та деталями оздоблення.",
      ),
    },
    {
      slug: "velocity",
      name: "Velocity",
      category: t("Automotive · Detailing", "Авто · Детейлінг"),
      desc: t(
        "A detailing studio website with a service selector. Compare the steps involved in caring for the paintwork and the interior.",
        "Сайт студії детейлінгу з вибором послуг. Порівняйте етапи догляду за кузовом і салоном.",
      ),
    },
    {
      slug: "aurea",
      name: "Aurea",
      category: t("Jewelry · E-commerce", "Прикраси · Інтернет-магазин"),
      desc: t(
        "A jewelry storefront with a compact shopping bag. Choose a finish and add the earrings to see the bag update.",
        "Магазин прикрас із компактним кошиком. Виберіть покриття й додайте сережки до кошика.",
      ),
    },
    {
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
      slug: "haven",
      name: "Haven",
      category: t("Real estate · Property search", "Нерухомість · Пошук житла"),
      desc: t(
        "A property finder with a short list of sample homes. Filter by feature and save your favorites for the current visit.",
        "Пошук житла на прикладі кількох будинків. Фільтруйте їх за зручностями й додавайте до обраного на час перегляду.",
      ),
    },
    {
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
export type Project = ReturnType<typeof projects>[number];
export const isConcept = (p: Project) => p.slug !== "family-pizza-sushi";
export function links(lang: Locale) {
  const t = translate(lang);
  return [
    ["work", t("Work", "Роботи")],
    ["services", t("Services", "Послуги")],
    ["process", t("Process", "Процес")],
    ["contact", t("Contact", "Контакти")],
  ];
}
