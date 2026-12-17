"use client";
import { useState, useSyncExternalStore } from "react";
import {
  ArrowRight,
  Monitor,
  Smartphone,
  Heart,
  ShoppingBag,
  Check,
  Orbit,
  Plus,
} from "lucide-react";
import { translate, type Project, type Props, isConcept } from "./data";
type DemoProps = Props & { project: Project };
const phoneQuery = "(max-width: 760px)";
function subscribeToWidth(notify: () => void) {
  const media = matchMedia(phoneQuery);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}
export function Demo({ lang, project }: DemoProps) {
  const t = translate(lang);
  const narrow = useSyncExternalStore(
    subscribeToWidth,
    () => matchMedia(phoneQuery).matches,
    () => false,
  );
  const [preview, setPreview] = useState<"desktop" | "mobile" | null>(null);
  const mobile = preview ? preview === "mobile" : narrow && !isConcept(project);
  return (
    <>
      <div className="switch flex items-center justify-between">
        <span>
          {isConcept(project)
            ? t("Interactive demo", "Інтерактивне демо")
            : t("Website preview", "Перегляд сайту")}
        </span>
        <div
          className={
            isConcept(project) ? "hidden min-[761px]:flex gap-2" : "flex gap-2"
          }
        >
          {[Monitor, Smartphone].map((Icon, i) => (
            <button
              key={i}
              aria-label={
                i ? t("Mobile", "Телефон") : t("Desktop", "Комп’ютер")
              }
              aria-pressed={mobile === !!i}
              onClick={() => setPreview(i ? "mobile" : "desktop")}
            >
              <Icon size={19} />
            </button>
          ))}
        </div>
      </div>
      <div className={"demo " + (mobile ? "mobile" : "desktop")}>
        <Showcase project={project} lang={lang} live mobile={mobile} />
      </div>
    </>
  );
}

export function Showcase({
  project,
  lang,
  live = false,
  mobile = false,
}: DemoProps & { live?: boolean; mobile?: boolean }) {
  if (project.kind !== "concept") {
    return (
      <div className={"screens " + project.slug}>
        <img
          loading={live ? "eager" : "lazy"}
          src={mobile ? project.mobile : project.desktop}
          alt={project.alt}
          width={mobile ? 390 : 1440}
          height={mobile ? 844 : 900}
        />
        {!live && (
          <img
            src={project.mobile}
            alt=""
            width="390"
            height="844"
            loading="lazy"
          />
        )}
      </div>
    );
  }
  return <Concept lang={lang} slug={project.slug} live={live} />;
}
function Concept({
  lang,
  slug,
  live,
}: Props & { slug: string; live: boolean }) {
  const t = translate(lang);
  const [choice, set] = useState(0),
    [saved, save] = useState<number[]>([]);
  const [tasks, setTasks] = useState([
    t("Review wireframes", "Переглянути прототипи"),
    t("Refine homepage", "Оновити головну"),
    t("Test mobile layout", "Перевірити мобільну версію"),
  ]);
  const [done, mark] = useState([0]);
  const [panel, show] = useState(false);
  const toggle = (list: number[], i: number) =>
    list.includes(i) ? list.filter((x) => x !== i) : [...list, i];
  function pick(labels: string[]) {
    return (
      <div className="options">
        {labels.map((label, i) =>
          live ? (
            <button
              key={label}
              aria-pressed={i === choice}
              onClick={() => set(i)}
            >
              {label}
            </button>
          ) : (
            <span key={label} className={i === choice ? "active" : ""}>
              {label}
            </span>
          ),
        )}
      </div>
    );
  }
  function action(label: string, fn: () => void) {
    return live ? (
      <button className="act" onClick={fn}>
        {label}
        <ArrowRight />
      </button>
    ) : (
      <span className="act">
        {label}
        <ArrowRight />
      </span>
    );
  }
  if (slug === "orbit") {
    const percent = Math.round((done.length / tasks.length) * 100);
    return (
      <div className="sample orbit">
        <div className="orbitLogo">
          <Orbit /> Orbit
        </div>
        <div className="board">
          <div className="stats">
            <div>{t("Daily progress", "Прогрес за день")}</div>
            <div
              className="chart"
              style={{
                background:
                  "conic-gradient(#6a51df " + percent + "%, #e7e3fa 0)",
              }}
            >
              <b aria-live="polite">{percent}%</b>
            </div>
            {done.length} / {tasks.length} {t("completed", "виконано")}
          </div>
          <div className="todos">
            <strong>{t("Today", "Сьогодні")}</strong>
            {tasks.map((task, i) => (
              <label key={i} className={done.includes(i) ? "done" : ""}>
                {live ? (
                  <input
                    type="checkbox"
                    checked={done.includes(i)}
                    onChange={() => mark(toggle(done, i))}
                  />
                ) : (
                  <i>{done.includes(i) && <Check />}</i>
                )}
                {task}
              </label>
            ))}
            {live && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const input = e.currentTarget.elements.namedItem(
                    "task",
                  ) as HTMLInputElement;
                  if (input.value.trim()) {
                    setTasks([...tasks, input.value.trim()]);
                    input.value = "";
                  }
                }}
              >
                <input
                  required
                  maxLength={80}
                  name="task"
                  aria-label={t("New task", "Нове завдання")}
                  placeholder={t("New task", "Нове завдання")}
                />
                <button aria-label={t("Add task", "Додати завдання")}>
                  <Plus />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }
  const metals = [t("Gold", "Золото"), t("Silver", "Срібло")];
  const homes = [
    t("Palm House", "Пальмовий дім"),
    t("Garden Villa", "Вілла з садом"),
  ];
  return (
    <div className={"sample " + slug + " view" + choice}>
      <img
        loading={live ? "eager" : "lazy"}
        className="photo"
        src={"/" + slug + ".webp"}
        alt=""
      />
      {slug === "forma" && (
        <>
          <div className="sampleBar">
            <b>Forma</b>
            <span>
              {t("Architecture & Interiors", "Архітектура та інтер’єр")}
            </span>
          </div>
          <div className="feature">
            <strong>{t("Courtyard House", "Дім із подвір’ям")}</strong>
            {pick([t("Overview", "Огляд"), t("Detail", "Деталі")])}
          </div>
        </>
      )}
      {slug === "velocity" && (
        <>
          <div className="sampleBar">
            <b>/// VELOCITY</b>
            <span>{t("Auto detailing", "Автодетейлінг")}</span>
          </div>
          <div className="feature">
            <strong>
              {t("Every detail.", "Кожна деталь.")}
              <br />
              {t("Refined.", "До блиску.")}
            </strong>
            {pick([t("Exterior", "Кузов"), t("Interior", "Салон")])}
            <p aria-live="polite">
              {choice
                ? t(
                    "Vacuum · Steam clean · Condition leather",
                    "Пилосос · Очищення парою · Догляд за шкірою",
                  )
                : t(
                    "Hand wash · Polish · Ceramic coat",
                    "Ручне миття · Полірування · Кераміка",
                  )}
            </p>
          </div>
        </>
      )}
      {slug === "aurea" && (
        <>
          <div className="sampleBar">
            <b>AUREA</b>
            <span>
              <ShoppingBag />
              {saved.length}
            </span>
          </div>
          <div className="feature">
            <strong>{t("Sculpted hoops", "Сережки‑кільця")}</strong>
            {pick(metals)}
            {action(
              saved.includes(choice)
                ? t("Remove from bag", "З кошика")
                : t("Add to bag", "До кошика"),
              () => save(toggle(saved, choice)),
            )}
            <p aria-live="polite">
              {saved.length > 0 &&
                t("Bag · ", "Кошик · ") +
                  saved.map((i) => metals[i]).join(", ")}
            </p>
          </div>
        </>
      )}
      {slug === "pulse" && (
        <>
          <div className="sampleBar">
            <b>ϟ PULSE</b>
            <span>{t("Personal training", "Персональні тренування")}</span>
          </div>
          <div className="feature">
            <strong>
              {t("Make it", "Твій час")}
              <br />
              {t("count.", "настав.")}
            </strong>
            {pick([15, 30, 45].map((n) => n + t(" min", " хв")))}
            <p aria-live="polite">
              {
                [
                  t(
                    "Warm-up · Sprints · Stretch",
                    "Розминка · Спринт · Розтяжка",
                  ),
                  t(
                    "Mobility · Intervals · Cooldown",
                    "Мобільність · Інтервали · Заминка",
                  ),
                  t(
                    "Warm-up · Strength · Run · Stretch",
                    "Розминка · Силові вправи · Біг · Розтяжка",
                  ),
                ][choice]
              }
            </p>
          </div>
        </>
      )}
      {slug === "haven" && (
        <>
          <div className="sampleBar">
            <b>Haven.</b>
            <span>
              <Heart />
              {saved.length}
            </span>
          </div>
          <div className="feature">
            <strong>{t("Find your place.", "Знайдіть свій дім.")}</strong>
            {!panel ? (
              action(t("Explore homes", "Обрати дім"), () => show(true))
            ) : (
              <div className="listings">
                {pick([
                  t("All", "Усі"),
                  t("Pool", "Басейн"),
                  t("Garden", "Сад"),
                ])}
                {homes.map(
                  (name, i) =>
                    (!choice || choice === i + 1) && (
                      <button
                        key={name}
                        aria-pressed={saved.includes(i)}
                        onClick={() => save(toggle(saved, i))}
                      >
                        {name}{" "}
                        <Heart
                          fill={saved.includes(i) ? "currentColor" : "none"}
                        />
                      </button>
                    ),
                )}
                <button onClick={() => show(false)}>
                  {t("Close", "Закрити")}
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
