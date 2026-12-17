"use client";
import { useState, useRef, useEffect } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Globe,
  Menu,
  X,
  Check,
  Copy,
  ChevronDown,
} from "lucide-react";
import { translate, email, links, type Props } from "./data";
import { inView } from "motion";
import { animate } from "motion/mini";

export function Header({ lang, slug }: Props & { slug?: string }) {
  const t = translate(lang);
  const [open, set] = useState("");
  const root = lang === "en" ? "/" : "/ua";
  const other = lang === "en" ? "/ua" : "/";
  const ref = useRef<HTMLElement>(null);
  const language = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    function outside(e: Event) {
      if (!ref.current?.contains(e.target as Node)) set("");
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, []);
  return (
    <>
      <a className="skip" href="#main">
        {t("Skip to content", "До вмісту")}
      </a>
      <header
        className="wrap mast"
        ref={ref}
        onKeyDown={(e) => {
          if (open && e.key === "Escape") {
            (open === "lang" ? language : menu).current?.focus();
            set("");
          }
        }}
      >
        <a className="brand" href={root} onClick={() => set("")}>
          <img src="/mark.svg" alt="" width="44" height="38" />
          Arctic Studio
        </a>
        <div className="tools flex items-center">
          <button
            className="language"
            ref={language}
            aria-label={t("EN — Choose language", "UA — Вибрати мову")}
            aria-expanded={open === "lang"}
            onClick={() => set(open === "lang" ? "" : "lang")}
          >
            <Globe size={17} />
            {t("EN", "UA")}
            <ChevronDown size={14} />
          </button>
          {open === "lang" && (
            <div className="langs">
              {["English", "Українська"].map((s, i) => {
                const active = i === Number(lang === "uk");
                return (
                  <a
                    key={s}
                    lang={i ? "uk" : "en"}
                    aria-current={active ? "true" : undefined}
                    href={
                      slug
                        ? (active ? root : other).replace(/\/$/, "") +
                          "/work/" +
                          slug
                        : active
                          ? root
                          : other
                    }
                    onClick={(e) => {
                      if (active) e.preventDefault();
                      else e.currentTarget.hash = location.hash;
                      set("");
                    }}
                  >
                    {s}
                    {active && <Check size={16} />}
                  </a>
                );
              })}
            </div>
          )}
          <a
            className="pill talk"
            href={root + "#contact"}
            onClick={() => set("")}
          >
            {t("Let's talk", "Написати")}
            <ArrowUpRight size={17} />
          </a>
          <button
            className="hamb"
            ref={menu}
            aria-expanded={open === "nav"}
            aria-label={t("Menu", "Меню")}
            onClick={() => set(open === "nav" ? "" : "nav")}
          >
            {open === "nav" ? <X /> : <Menu />}
          </button>
        </div>
        <nav className={open === "nav" ? "opened" : ""}>
          {links(lang).map(([id, name]) => (
            <a key={id} href={root + "#" + id} onClick={() => set("")}>
              {name}
            </a>
          ))}
        </nav>
      </header>
    </>
  );
}

const scenes = ["ice", "cave", "snow"];
export function Landscape({ lang }: Props) {
  const t = translate(lang);
  const [slide, set] = useState(0);
  return (
    <>
      <div className="scene" aria-hidden="true">
        <img
          className="scenery"
          key={slide}
          src={"/" + scenes[slide] + ".webp"}
          fetchPriority="high"
          alt=""
        />
        {!slide && <div className="lights" />}
      </div>
      <div className="wrap rail flex items-center justify-between">
        <a href="#work" className="explore">
          <span>
            <ArrowDown size={17} />
          </span>
          {t("Scroll to explore", "Гортайте далі")}
        </a>
        <div className="slider flex items-center">
          <span className="counts" aria-live="polite">
            0{slide + 1}
            <i>
              <b style={{ left: (slide * 100) / 3 + "%" }} />
            </i>
            <small>03</small>
            <span className="sr-only">
              {
                [
                  t("Iceberg", "Айсберг"),
                  t("Ice cave", "Крижана печера"),
                  t("Snow ridge", "Сніговий хребет"),
                ][slide]
              }
            </span>
          </span>
          <button
            aria-label={t("Previous background", "Попереднє тло")}
            onClick={() => set((slide + 2) % 3)}
          >
            <ArrowLeft />
          </button>
          <button
            aria-label={t("Next background", "Наступне тло")}
            onClick={() => set((slide + 1) % 3)}
          >
            <ArrowRight />
          </button>
        </div>
      </div>
    </>
  );
}
export function CopyEmail({ lang }: Props) {
  const t = translate(lang);
  const [message, set] = useState("");
  useEffect(() => {
    if (message) {
      const id = setTimeout(() => set(""), 3000);
      return () => clearTimeout(id);
    }
  }, [message]);
  return (
    <button
      className="copy"
      aria-label={t("Copy email address", "Скопіювати адресу")}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
          set(t("Copied", "Скопійовано"));
        } catch {
          set(
            t(
              "Select the address to copy it",
              "Виділіть адресу для копіювання",
            ),
          );
        }
      }}
    >
      <Copy size={18} />
      <span role="status">{message}</span>
    </button>
  );
}
export function Reveals() {
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches) return;
    return inView(".reveal", (el) => {
      if (!preference.matches)
        animate(
          el,
          {
            opacity: [0.55, 1],
            transform: ["translateY(15px)", "translateY(0px)"],
          },
          { duration: 0.55, ease: "easeOut" },
        );
    });
  }, []);
  return null;
}
