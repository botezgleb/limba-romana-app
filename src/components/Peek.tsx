"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { lookupRo, lookupRu, type Hit } from "@/lib/lookup";

/** Задержка перед показом: мышь, проезжающая мимо, не должна ничего открывать. */
const HOVER_DELAY = 450;

/**
 * Подсказка «подсмотреть»: при наведении (с задержкой) или по нажатию на телефоне
 * показывает содержимое над словом. onOpen вызывается один раз при первом открытии.
 */
export function Peek({ content, children, onOpen }: { content: ReactNode; children: ReactNode; onOpen?: () => void }) {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const opened = useRef(false);

  useEffect(() => () => clearTimeout(timer.current), []);

  function show() {
    setOpen(true);
    if (!opened.current) {
      opened.current = true;
      onOpen?.();
    }
  }

  return (
    <span
      tabIndex={0}
      role="button"
      aria-expanded={open}
      onMouseEnter={() => {
        clearTimeout(timer.current);
        timer.current = setTimeout(show, HOVER_DELAY);
      }}
      onMouseLeave={() => {
        clearTimeout(timer.current);
        setOpen(false);
      }}
      onClick={() => (open ? setOpen(false) : show())}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      onBlur={() => setOpen(false)}
      className="relative cursor-help underline decoration-line-strong decoration-dotted decoration-2 underline-offset-[0.18em] outline-none transition hover:decoration-accent focus-visible:decoration-accent"
    >
      {children}
      {open && (
        <span
          role="tooltip"
          className="absolute bottom-full left-0 z-30 mb-2 w-max max-w-[min(20rem,80vw)] animate-rise sm:left-1/2 sm:-translate-x-1/2 rounded-[3px] bg-ink px-3.5 py-2.5 text-left text-sm font-normal leading-snug tracking-normal text-paper no-underline shadow-[0_16px_40px_-16px_rgb(17_19_23/0.6)]"
        >
          <span className="mono-label mb-1 block text-[9px] text-paper/50">подсказка</span>
          {content}
          <span className="absolute left-4 top-full border-x-[6px] sm:left-1/2 sm:-translate-x-1/2 border-t-[6px] border-x-transparent border-t-ink" />
        </span>
      )}
    </span>
  );
}

function Hits({ hits, lang }: { hits: Hit[]; lang: "ro" | "ru" }) {
  return (
    <span className="block space-y-1">
      {hits.map((h) => (
        <span key={h.id} className="block">
          {lang === "ro" && h.form && <span className="text-paper/60">{h.form} → </span>}
          <b className="font-semibold" lang="ro">
            {h.ro}
          </b>
          <span className="text-paper/80"> — {h.ru}</span>
          <span className="mono-label ml-1.5 text-[9px] text-paper/40">{h.tag}</span>
        </span>
      ))}
    </span>
  );
}

/** Текст, где каждое слово из словаря можно подсмотреть. Неизвестные слова остаются обычным текстом. */
export function PeekText({ text, lang, onOpen }: { text: string; lang: "ro" | "ru"; onOpen?: () => void }) {
  const lookup = lang === "ro" ? lookupRo : lookupRu;
  return (
    <>
      {text.split(/(\s+)/).map((token, i) => {
        if (!token.trim()) return token;
        const m = token.match(/^([«„"(]*)(.*?)([.,!?;:»“")…]*)$/);
        const [, pre, word, post] = m ?? ["", "", token, ""];
        const hits = word ? lookup(word) : [];
        if (!hits.length) return <span key={i}>{token}</span>;
        return (
          <span key={i}>
            {pre}
            <Peek content={<Hits hits={hits} lang={lang} />} onOpen={onOpen}>
              {word}
            </Peek>
            {post}
          </span>
        );
      })}
    </>
  );
}
