"use client";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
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
      <div
        className={
          "demo " +
          (mobile ? "mobile" : "desktop") +
          (!preview && !isConcept(project) ? " auto" : "")
        }
      >
        <Showcase
          project={project}
          lang={lang}
          live
          mobile={mobile}
          auto={!preview}
        />
      </div>
    </>
  );
}

export function Showcase({
  project,
  lang,
  live = false,
  mobile = false,
  auto = false,
  compact = false,
}: DemoProps & {
  live?: boolean;
  mobile?: boolean;
  auto?: boolean;
  compact?: boolean;
}) {
  if (project.kind !== "concept") {
    return (
      <div className={"screens " + project.slug}>
        {live ? (
          <picture>
            {project.slug === "simply-chocolate" && (auto || mobile) && (
              <source
                type="image/avif"
                media={auto ? phoneQuery : undefined}
                srcSet="/simply-chocolate-mobile.avif"
                width="780"
                height="1688"
              />
            )}
            {auto && (
              <source
                media={phoneQuery}
                srcSet={project.mobile}
                width="780"
                height="1688"
              />
            )}
            <img
              src={mobile ? project.mobile : project.desktop}
              alt={project.alt}
              width={mobile ? 780 : 1440}
              height={mobile ? 1688 : 900}
            />
          </picture>
        ) : (
          <>
            <Image
              src={project.desktop}
              alt={project.alt}
              width={1440}
              height={900}
              sizes={
                project.kind === "featured"
                  ? "(min-width: 1663px) 380px, (min-width: 1100px) 23vw, 71vw"
                  : "(min-width: 1663px) 380px, (min-width: 1100px) 23vw, (min-width: 660px) 35vw, 71vw"
              }
            />
            <Image
              src={project.mobile}
              alt=""
              width={780}
              height={1688}
              sizes={
                project.kind === "featured"
                  ? "(min-width: 1663px) 112px, (min-width: 1100px) 7vw, 20vw"
                  : "(min-width: 1663px) 112px, (min-width: 1100px) 7vw, (min-width: 660px) 10vw, 20vw"
              }
            />
          </>
        )}
      </div>
    );
  }
  return (
    <Concept lang={lang} slug={project.slug} live={live} compact={compact} />
  );
}
function TaskForm({ lang, add }: Props & { add: (task: string) => void }) {
  const t = translate(lang);
  const field = useRef<HTMLInputElement>(null);
  const [ready, setReady] = useState(false);
  const [invalid, setInvalid] = useState(false);
  // This demo only works in memory. Prevent native GET submissions before hydration.
  useEffect(() => setReady(true), []);
  return (
    <>
      <p id="task-note">
        {t("Demo: data is not sent.", "Демо: дані не надсилаються")}
      </p>
      <form
        autoComplete="off"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          const input = field.current!;
          const task = input.value.trim();
          setInvalid(!task);
          if (task) {
            add(task);
            input.value = "";
          }
          input.focus();
        }}
      >
        <input
          ref={field}
          disabled={!ready}
          required
          maxLength={80}
          spellCheck={false}
          aria-label={t("New task", "Нове завдання")}
          aria-describedby={invalid ? "task-note task-error" : "task-note"}
          aria-invalid={invalid}
          onChange={() => setInvalid(false)}
          placeholder={t("New task", "Нове завдання")}
        />
        <button disabled={!ready} aria-label={t("Add task", "Додати завдання")}>
          <Plus />
        </button>
      </form>
      {invalid && (
        <p role="alert" id="task-error">
          {t("Enter a task name.", "Введіть назву завдання.")}
        </p>
      )}
      <noscript>
        {t(
          "Enable JavaScript to try the demo.",
          "Увімкніть JavaScript для роботи демо.",
        )}
      </noscript>
    </>
  );
}

function Concept({
  lang,
  slug,
  live,
  compact,
}: Props & { slug: string; live: boolean; compact: boolean }) {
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
              <TaskForm
                lang={lang}
                add={(task) => setTasks((current) => [...current, task])}
              />
            )}
          </div>
        </div>
      </div>
    );
  }
  const photoAlt: Record<string, string> = {
    forma: choice
      ? t(
          "Close-up of the concrete facade and olive tree",
          "Бетонний фасад і оливкове дерево зблизька",
        )
      : t(
          "Olive tree in the courtyard of a concrete house",
          "Оливкове дерево на подвір’ї бетонного будинку",
        ),
    aurea: t(
      "Sculpted hoop earrings on stone",
      "Рельєфні сережки-кільця на камені",
    ),
    haven: t(
      "Villa with a pool and palm trees at sunset",
      "Вілла з басейном і пальмами на заході сонця",
    ),
    velocity: t(
      "Black sports car under red studio lights",
      "Чорний спортивний автомобіль у червоному світлі",
    ),
    pulse: t("Sprinter in motion", "Спринтер на тренуванні"),
  };
  const metals = [t("Gold", "Золото"), t("Silver", "Срібло")];
  const homes = [
    t("Palm House", "Пальмовий дім"),
    t("Garden Villa", "Вілла з садом"),
  ];
  return (
    <div className={"sample " + slug + " view" + choice}>
      <Image
        width={1280}
        height={853}
        sizes={
          live
            ? "90vw"
            : compact
              ? "200px"
              : "(max-width: 659px) 90vw, (max-width: 1099px) 44vw, (max-width: 1662px) 30vw, 480px"
        }
        loading={live ? "eager" : "lazy"}
        className="photo"
        src={"/" + slug + ".webp"}
        alt={live ? photoAlt[slug] : ""}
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
