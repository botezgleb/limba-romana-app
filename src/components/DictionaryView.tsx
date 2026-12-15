"use client";

import { SpeakButton } from "./Speak";
import { useDeferredValue, useMemo, useState } from "react";
import { ENTRIES, KIND_LABEL, type Entry, type Kind } from "@/lib/dictionary";
import { normalize } from "@/lib/text";
import { AdjTable, NounTable, VerbFullTable } from "./FormTables";
import { pill } from "./ui/styles";

type Filter = Kind | "all";
const FILTERS: Filter[] = ["all", "nouns", "verbs", "adjectives", "other"];

const COUNTS = Object.fromEntries(FILTERS.map((f) => [f, f === "all" ? ENTRIES.length : ENTRIES.filter((e) => e.kind === f).length]));

function letterOf(e: Entry): string {
  return e.ro.replace(/^a /, "").charAt(0).toUpperCase();
}

export function DictionaryView() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const deferredQuery = useDeferredValue(query);

  const groups = useMemo(() => {
    const q = normalize(deferredQuery, false);
    const found = ENTRIES.filter((e) => (filter === "all" || e.kind === filter) && (!q || e.search.includes(q)));
    const map = new Map<string, Entry[]>();
    for (const e of found) {
      const l = letterOf(e);
      if (!map.has(l)) map.set(l, []);
      map.get(l)!.push(e);
    }
    return { total: found.length, list: [...map.entries()] };
  }, [deferredQuery, filter]);

  return (
    <div className="space-y-5">
      <div className="sticky top-14 z-10 -mx-4 space-y-3 border-b border-line bg-paper/85 px-4 pb-4 pt-3 backdrop-blur-md sm:-mx-6 sm:px-6">
        <div className="relative">
        <span className="mono-label pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted">Поиск</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск по-румынски или по-русски: casa, mănânc, дом…"
          autoComplete="off"
          spellCheck={false}
          className="w-full rounded-[3px] border border-line-strong bg-surface py-3 pl-24 pr-4 text-lg tracking-tight text-ink outline-none transition placeholder:text-muted/70 focus:border-accent focus:ring-4 focus:ring-accent/10"
        />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={pill(filter === f)}
            >
              {f === "all" ? "Все" : KIND_LABEL[f]} <span className="opacity-50">{COUNTS[f]}</span>
            </button>
          ))}
        </div>
      </div>

      {groups.total === 0 ? (
        <p className="py-10 text-center text-muted">Ничего не найдено</p>
      ) : (
        <>
          {query && <p className="text-sm text-muted">Найдено: {groups.total}</p>}
          {groups.list.map(([letter, entries]) => (
            <section key={letter}>
              <h2 className="mb-3 flex items-center gap-3"><span className="font-mono text-2xl font-light text-accent">{letter}</span><span className="h-px flex-1 bg-line" /><span className="mono-label text-[10px] text-muted">{entries.length}</span></h2>
              <ul className="relative divide-y divide-line rounded-[3px] border border-line bg-surface/90">
                {entries.map((e) => (
                  <li key={e.id}>
                    <EntryRow entry={e} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </>
      )}
    </div>
  );
}

function EntryRow({ entry: e }: { entry: Entry }) {
  // Таблицы форм рисуются только у раскрытых строк: иначе страница весит сотни килобайт.
  const [open, setOpen] = useState(false);
  return (
    <details className="group" onToggle={(ev) => setOpen(ev.currentTarget.open)}>
      <summary className="flex cursor-pointer list-none items-baseline gap-3 px-5 py-3 transition hover:bg-accent-soft/50 [&::-webkit-details-marker]:hidden">
        {/* На телефоне перевод уходит под слово, с sm — всё в одну строку. */}
        <div className="min-w-0 flex-1 sm:contents">
          <div className="flex items-baseline gap-2 sm:contents">
            <span lang="ro" className="min-w-0 font-medium tracking-tight text-ink wrap-anywhere sm:wrap-normal">{e.ro}</span>
            <SpeakButton text={e.ro} className="-my-1 self-center text-sm" />
          </div>
          <span className="block text-ink-soft wrap-anywhere sm:wrap-normal">{e.ru}</span>
        </div>
        <span className="mono-label ml-auto shrink-0 text-[10px] text-muted">{e.tag}</span>
        <span className="shrink-0 text-xs text-muted transition-transform group-open:rotate-90 group-open:text-accent">›</span>
      </summary>
      {open && (
        <div className="border-t border-line bg-paper/70 px-5 py-4 text-sm text-ink">
          {e.kind === "nouns" && <NounTable noun={e.noun} />}
          {e.kind === "verbs" && <VerbFullTable verb={e.verb} />}
          {e.kind === "adjectives" && <AdjTable adj={e.adj} />}
          {e.kind === "other" && <div className="text-sm">{e.word.note ?? "Неизменяемое слово."}</div>}
        </div>
      )}
    </details>
  );
}
