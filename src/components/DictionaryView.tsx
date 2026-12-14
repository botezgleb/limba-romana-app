"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { ENTRIES, KIND_LABEL, type Entry, type Kind } from "@/lib/dictionary";
import { normalize } from "@/lib/text";
import { AdjTable, NounTable, VerbFullTable } from "./FormTables";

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
      <div className="sticky top-14.25 z-5 -mx-4 space-y-3 bg-stone-50/95 px-4 pb-3 pt-1 backdrop-blur">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск по-румынски или по-русски: casa, mănânc, дом…"
          autoComplete="off"
          spellCheck={false}
          className="w-full rounded-xl border-2 border-stone-300 bg-white px-4 py-2.5 text-lg outline-none focus:border-blue-700"
        />
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                filter === f ? "border-blue-800 bg-blue-800 text-white" : "border-stone-300 bg-white text-stone-700 hover:border-stone-500"
              }`}
            >
              {f === "all" ? "Все" : KIND_LABEL[f]} <span className="opacity-60">{COUNTS[f]}</span>
            </button>
          ))}
        </div>
      </div>

      {groups.total === 0 ? (
        <p className="py-10 text-center text-stone-500">Ничего не найдено</p>
      ) : (
        <>
          {query && <p className="text-sm text-stone-500">Найдено: {groups.total}</p>}
          {groups.list.map(([letter, entries]) => (
            <section key={letter}>
              <h2 className="mb-2 text-sm font-semibold text-blue-800">{letter}</h2>
              <ul className="divide-y divide-stone-100 overflow-hidden rounded-xl border border-stone-200 bg-white">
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
      <summary className="flex cursor-pointer list-none items-baseline gap-3 px-4 py-2.5 hover:bg-stone-50 [&::-webkit-details-marker]:hidden">
        <span className="font-semibold text-stone-900">{e.ro}</span>
        <span className="text-stone-600">{e.ru}</span>
        <span className="ml-auto shrink-0 text-xs text-stone-400">{e.tag}</span>
        <span className="shrink-0 text-xs text-stone-400 transition-transform group-open:rotate-90">▶</span>
      </summary>
      {open && (
        <div className="border-t border-stone-100 bg-stone-50/60 px-4 py-3 text-stone-800">
          {e.kind === "nouns" && <NounTable noun={e.noun} />}
          {e.kind === "verbs" && <VerbFullTable verb={e.verb} />}
          {e.kind === "adjectives" && <AdjTable adj={e.adj} />}
          {e.kind === "other" && <div className="text-sm">{e.word.note ?? "Неизменяемое слово."}</div>}
        </div>
      )}
    </details>
  );
}
