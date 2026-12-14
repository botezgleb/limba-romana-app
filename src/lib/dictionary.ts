// Единый список всех слов: для страницы словаря и для режима «Слова».

import { ADJECTIVES, type Adjective } from "./adjectives";
import { NOUNS, type Noun } from "./nouns";
import { normalize } from "./text";
import { PERSONS, TENSES, VERBS, conjugate, type Verb } from "./verbs";
import { POS_LABEL, WORDS, type Word } from "./words";

export type Kind = "nouns" | "verbs" | "adjectives" | "other";

export const KIND_LABEL: Record<Kind, string> = {
  nouns: "Существительные",
  verbs: "Глаголы",
  adjectives: "Прилагательные",
  other: "Другие слова",
};

type Base = { id: string; ro: string; ru: string; tag: string; search: string };
export type Entry =
  | (Base & { kind: "nouns"; noun: Noun })
  | (Base & { kind: "verbs"; verb: Verb })
  | (Base & { kind: "adjectives"; adj: Adjective })
  | (Base & { kind: "other"; word: Word });

const GENDER_TAG = { m: "м.", f: "ж.", n: "ср." } as const;

/** Строка для поиска: все формы и перевод, без диакритики. */
function searchKey(...parts: string[]): string {
  return normalize(parts.join(" "), false);
}

export const ENTRIES: Entry[] = [
  ...NOUNS.map(
    (noun): Entry => ({
      kind: "nouns",
      id: `n:${noun.sg}`,
      ro: noun.sg,
      ru: noun.ru,
      tag: `сущ. ${GENDER_TAG[noun.g]}`,
      noun,
      search: searchKey(noun.sg, noun.sgDef, noun.pl, noun.plDef, noun.gdSg, noun.ru),
    }),
  ),
  ...VERBS.map(
    (verb): Entry => ({
      kind: "verbs",
      id: `v:${verb.inf}`,
      ro: `a ${verb.inf}`,
      ru: verb.ru,
      tag: "глагол",
      verb,
      search: searchKey(verb.inf, ...TENSES.flatMap((t) => PERSONS.map((_, p) => conjugate(verb, t.id, p))), verb.ru),
    }),
  ),
  ...ADJECTIVES.map(
    (adj): Entry => ({
      kind: "adjectives",
      id: `a:${adj.ms}`,
      ro: adj.ms,
      ru: adj.ru,
      tag: "прил.",
      adj,
      search: searchKey(adj.ms, adj.fs, adj.mp, adj.fp, adj.ru),
    }),
  ),
  ...WORDS.map(
    (word): Entry => ({
      kind: "other",
      id: `w:${word.pos}:${word.ro}`,
      ro: word.ro,
      ru: word.ru,
      tag: POS_LABEL[word.pos],
      word,
      search: searchKey(word.ro, word.ru, word.note ?? ""),
    }),
  ),
].sort((a, b) => a.ro.replace(/^a /, "").localeCompare(b.ro.replace(/^a /, ""), "ro"));

/** «рука (кисть)» → ["рука (кисть)", "рука"]; «в, к, на» → [..., "в", "к", "на"]. Скобки — пояснение, не вариант. */
export function ruVariants(ru: string): string[] {
  const parts = ru
    .replace(/\([^)]*\)/g, "")
    .split(/[,/]/)
    .map((s) => s.trim())
    .filter(Boolean);
  return [...new Set([ru, ...parts])];
}

/** Все румынские варианты для русского слова (синонимы: azi / astăzi, mereu / întotdeauna). */
export function roAnswersFor(entry: Entry): string[] {
  const variants = new Set(ruVariants(entry.ru).map((v) => normalize(v)));
  const out = [entry.ro];
  for (const e of ENTRIES) {
    if (e.id === entry.id || !ruVariants(e.ru).some((v) => variants.has(normalize(v)))) continue;
    out.push(e.ro);
  }
  // глагол можно писать без частицы «a»
  return [...new Set(out.flatMap((ro) => (ro.startsWith("a ") ? [ro, ro.slice(2)] : [ro])))];
}

/** Все русские варианты для румынского слова (омонимы: rău — плохой / плохо). */
export function ruAnswersFor(entry: Entry): string[] {
  return ENTRIES.filter((e) => e.ro === entry.ro).flatMap((e) => ruVariants(e.ru));
}
