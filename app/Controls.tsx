"use client";
import { useState, useRef, useEffect } from "react";
import {
  ArrowUpRight,
  Globe,
  Check,
  Copy,
  ChevronDown,
  Pause,
  Play,
} from "lucide-react";
import dynamic from "next/dynamic";
import { translate, email, links, type Props } from "./data";

const desktopQuery = "(min-width: 851px)";
const Weather = dynamic(() => import("./Weather"), { ssr: false });

export function Header({ lang, slug }: Props & { slug?: string }) {
  const t = translate(lang);
  const [open, set] = useState("");
  const [motion, setMotion] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const preference = matchMedia(
      "(prefers-reduced-motion: no-preference) and (forced-colors: none)",
    );
    const data = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    const sync = () => setMotion(preference.matches && !data?.saveData);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);
  const weatherLabel = paused
    ? t("Resume snow and contours", "Відновити анімацію снігу й контурів")
    : t("Pause snow and contours", "Призупинити анімацію снігу й контурів");
  const root = lang === "en" ? "/" : "/ua";
  const other = lang === "en" ? "/ua" : "/";
  const ref = useRef<HTMLElement>(null);
  const language = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const desktop = matchMedia(desktopQuery);
    const close = () => set("");
    desktop.addEventListener("change", close);
    function outside(e: Event) {
      if (!(e.target instanceof Element)) return;
      const container =
        open === "lang" ? ".language, .langs" : ".hamb, #navigation";
      if (!e.target.closest(container)) set("");
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);
  const nav = useRef<HTMLElement>(null);
  const hoveredLink = useRef<HTMLAnchorElement | null>(null);
  const [active, select] = useState(slug ? "work" : "");

  useEffect(() => {
    if (open === "nav")
      nav.current?.querySelector("a")?.focus({ preventScroll: true });
    if (open === "lang")
      ref.current?.querySelector<HTMLAnchorElement>(".langs a")?.focus();
  }, [open]);

  useEffect(() => {
    const header = ref.current!;
    const sections = links(lang).map(([id]) => document.getElementById(id));
    let offsets: { id: string; top: number }[] = [];
    let frame = 0;
    function update() {
      frame = 0;
      header.classList.toggle("scrolled", scrollY > 24);
      const bottom =
        scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      const current = offsets
        .filter(({ top }) => top <= scrollY + innerHeight * 0.35)
        .pop();
      select(bottom ? "contact" : (current?.id ?? (slug ? "work" : "")));
    }
    function resize() {
      offsets = sections.flatMap((section) =>
        section
          ? [
              {
                id: section.id,
                top: section.getBoundingClientRect().top + scrollY,
              },
            ]
          : [],
      );
      update();
    }
    function scroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(document.body);
    window.addEventListener("scroll", scroll);
    window.addEventListener("resize", resize);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(frame);
    };
  }, [lang, slug]);

  useEffect(() => {
    const bar = nav.current!;
    const desktop = matchMedia(desktopQuery);
    function updateLine() {
      // A mobile link spans the entire menu. Never reuse that width on desktop.
      if (!desktop.matches) {
        hoveredLink.current = null;
        bar.style.removeProperty("--line-width");
        bar.style.removeProperty("--line-x");
        bar.style.removeProperty("--line-opacity");
        return;
      }
      const target =
        hoveredLink.current ??
        bar.querySelector<HTMLAnchorElement>("a:focus-visible") ??
        bar.querySelector<HTMLAnchorElement>("[aria-current]");
      bar.style.setProperty("--line-opacity", target ? "1" : "0");
      if (target) {
        bar.style.setProperty("--line-x", target.offsetLeft + "px");
        bar.style.setProperty("--line-width", target.offsetWidth + "px");
      }
    }
    function highlight(event: PointerEvent) {
      if (!desktop.matches || event.pointerType === "touch") return;
      const link = event.target instanceof Element
        ? event.target.closest<HTMLAnchorElement>("a")
        : null;
      // Keep the underline in place while crossing the space between links.
      if (!link || link === hoveredLink.current) return;
      hoveredLink.current = link;
      updateLine();
    }
    function leave() {
      hoveredLink.current = null;
      updateLine();
    }
    let focusFrame = 0;
    function focusChanged() {
      cancelAnimationFrame(focusFrame);
      focusFrame = requestAnimationFrame(updateLine);
    }
    const observer = new ResizeObserver(updateLine);
    updateLine();
    observer.observe(bar);
    desktop.addEventListener("change", updateLine);
    bar.addEventListener("pointerover", highlight);
    bar.addEventListener("pointerleave", leave);
    bar.addEventListener("focusin", focusChanged);
    bar.addEventListener("focusout", focusChanged);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(focusFrame);
      desktop.removeEventListener("change", updateLine);
      bar.removeEventListener("pointerover", highlight);
      bar.removeEventListener("pointerleave", leave);
      bar.removeEventListener("focusin", focusChanged);
      bar.removeEventListener("focusout", focusChanged);
    };
  }, [active]);

  return (
    <>
      <a className="skip" href="#main">
        {t("Skip to content", "До вмісту")}
      </a>
      <header
        className="wrap mast"
        ref={ref}
        onKeyDown={(e) => {
          if (open === "nav" && e.key === "Tab") {
            const first = nav.current?.querySelector<HTMLAnchorElement>("a");
            const last =
              nav.current?.querySelector<HTMLAnchorElement>("a:last-child");
            if (e.target === menu.current) {
              e.preventDefault();
              (e.shiftKey ? last : first)?.focus();
            } else if (e.target === (e.shiftKey ? first : last)) {
              e.preventDefault();
              menu.current?.focus();
            }
          }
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
        <nav
          id="navigation"
          ref={nav}
          aria-label={t("Main", "Основна")}
          className={open === "nav" ? "opened" : ""}
        >
          {links(lang).map(([id, name]) => (
            <a
              key={id}
              aria-current={active === id ? "location" : undefined}
              href={root + "#" + id}
              onClick={() => {
                set("");
                document.getElementById(id)?.focus({ preventScroll: true });
              }}
            >
              {name}
            </a>
          ))}
        </nav>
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
                      if (active) {
                        e.preventDefault();
                        language.current?.focus();
                      } else e.currentTarget.hash = location.hash;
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
          {motion && (
            <button
              type="button"
              className="weather-toggle"
              onClick={() => setPaused(!paused)}
              title={weatherLabel}
              aria-label={weatherLabel}
            >
              {paused ? <Play size={14} /> : <Pause size={14} />}
            </button>
          )}
          <a
            className="pill secondary talk"
            href={root + "#contact"}
            onClick={() => set("")}
          >
            {t("Let's talk", "Написати")}
            <ArrowUpRight size={17} />
          </a>
          <button
            className="hamb"
            ref={menu}
            aria-controls="navigation"
            aria-expanded={open === "nav"}
            aria-label={t("Menu", "Меню")}
            onClick={() => set(open === "nav" ? "" : "nav")}
          >
            <span aria-hidden="true" />
          </button>
        </div>
      </header>
      {motion && !paused && <Weather />}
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
// Pointer effects never control navigation or content visibility.
function trackPointer(el: HTMLElement) {
  const button = el.classList.contains("solid");
  let frame = 0;
  function reset() {
    cancelAnimationFrame(frame);
    for (const name of ["--x", "--y", "--dx", "--dy"])
      el.style.removeProperty(name);
  }
  function move(e: PointerEvent) {
    if (e.pointerType !== "mouse") return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const box = el.getBoundingClientRect();
      const x = e.clientX - box.left,
        y = e.clientY - box.top;
      if (button) {
        el.style.setProperty("--dx", (x / box.width - 0.5) * 8 + "px");
        el.style.setProperty("--dy", (y / box.height - 0.5) * 6 + "px");
      } else {
        el.style.setProperty("--x", x + "px");
        el.style.setProperty("--y", y + "px");
      }
    });
  }
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerleave", reset);
  return () => {
    reset();
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerleave", reset);
  };
}

export function Reveals() {
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        entry.target.classList.add("entered");
      }
    });
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
    const media = matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    let dispose: Array<() => void> = [];
    function sync() {
      dispose.forEach((cleanup) => cleanup());
      dispose = media.matches
        ? Array.from(
            document.querySelectorAll<HTMLElement>(
              ".actions .solid, .live, .tile",
            ),
            trackPointer,
          )
        : [];
    }
    sync();
    media.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", sync);
      dispose.forEach((cleanup) => cleanup());
    };
  }, []);
  return null;
}
