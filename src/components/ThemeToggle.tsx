"use client";

import { useLayoutEffect } from "react";
import { THEME_KEY, type Theme } from "@/lib/theme";

const DARK_QUERY = "(prefers-color-scheme: dark)";

const systemTheme = (): Theme => (window.matchMedia(DARK_QUERY).matches ? "dark" : "light");

function savedTheme(): Theme | null {
  try {
    const t = localStorage.getItem(THEME_KEY);
    return t === "light" || t === "dark" ? t : null;
  } catch {
    return null;
  }
}

const apply = (t: Theme) => document.documentElement.setAttribute("data-theme", t);

function toggle() {
  const next: Theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  apply(next);
  try {
    // Выбор совпал с системным — снова следуем за системой.
    if (next === systemTheme()) localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, next);
  } catch {
    /* приватный режим и т.п. */
  }
}

/** Переключатель темы. Иконку выбирает CSS, поэтому сервер и клиент рендерят одно и то же. */
export function ThemeToggle() {
  useLayoutEffect(() => {
    const sync = () => apply(savedTheme() ?? systemTheme());
    const onStorage = (e: StorageEvent) => {
      if (e.key === THEME_KEY || e.key === null) sync();
    };
    const mq = window.matchMedia(DARK_QUERY);
    sync();
    mq.addEventListener("change", sync);
    window.addEventListener("storage", onStorage);
    return () => {
      mq.removeEventListener("change", sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const icon = { width: 15, height: 15, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Переключить светлую и тёмную тему"
      title="Светлая / тёмная тема"
      className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink-soft transition hover:border-ink-soft hover:text-ink"
    >
      <svg {...icon} className="dark:hidden" aria-hidden>
        <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
      </svg>
      <svg {...icon} className="hidden dark:block" aria-hidden>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
  );
}
