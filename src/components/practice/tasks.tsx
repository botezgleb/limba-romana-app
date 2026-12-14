"use client";

import { ADJECTIVES, adjFor } from "@/lib/adjectives";
import { ENTRIES, roAnswersFor, ruAnswersFor } from "@/lib/dictionary";
import { GENDER_LABEL, NOUNS, NOUN_TASKS, nounForm, type NounTaskId } from "@/lib/nouns";
import { SENTENCES } from "@/lib/sentences";
import { pick } from "@/lib/text";
import { PERSONS, TENSES, VERBS, acceptedForms, conjugate, type TenseId } from "@/lib/verbs";
import type { Question } from "../Drill";
import { ConjTable, NounTable } from "../FormTables";

// Каждое задание однозначно задаётся строковым ключом. По ключу его можно собрать заново —
// так интервальное повторение и страница ошибок показывают задания из любого режима.

export type Mode = "verbs" | "nouns" | "adjectives" | "vocab" | "sentences";

export const MODE_LABEL: Record<Mode, string> = {
  verbs: "Глаголы",
  nouns: "Существительные",
  adjectives: "Прилагательные",
  vocab: "Слова",
  sentences: "Предложения",
};

export type Dir = "ru-ro" | "ro-ru";

const verbByInf = new Map(VERBS.map((v) => [v.inf, v]));
const nounBySg = new Map(NOUNS.map((n) => [n.sg, n]));
const adjByMs = new Map(ADJECTIVES.map((a) => [a.ms, a]));
const entryById = new Map(ENTRIES.map((e) => [e.id, e]));
const sentenceByRo = new Map(SENTENCES.map((s) => [s.ro[0], s]));

/** Ключ может содержать «|» только как разделитель последнего поля. */
function splitLast(key: string): [string, string] {
  const i = key.lastIndexOf("|");
  return [key.slice(0, i), key.slice(i + 1)];
}

// ── Глаголы: «merge|perfect|3» ────────────────────────────────────────────────

export const verbKey = (inf: string, tense: TenseId, p: number) => `${inf}|${tense}|${p}`;

export function buildVerb(key: string): Question | null {
  const [inf, tenseId, ps] = key.split("|");
  const verb = verbByInf.get(inf);
  const tense = TENSES.find((t) => t.id === tenseId);
  const p = Number(ps);
  if (!verb || !tense || !(p >= 0 && p < 6)) return null;
  return {
    key,
    label: `${tense.ro} · ${tense.ru}`,
    prompt: (
      <>
        <span className="text-accent">{PERSONS[p].ro.join(" / ")}</span> · a {verb.inf}
      </>
    ),
    hint: `${PERSONS[p].ru} — ${verb.ru}`,
    answers: acceptedForms(verb, tense.id, p),
    speak: `a ${verb.inf}`,
    speakAnswer: `${PERSONS[p].ro[0]} ${conjugate(verb, tense.id, p)}`,
    explain: <ConjTable verb={verb} tense={tense.id} highlight={p} />,
  };
}

// ── Существительные: «casă|pl» ────────────────────────────────────────────────

export const nounKey = (sg: string, task: NounTaskId) => `${sg}|${task}`;

export function buildNoun(key: string): Question | null {
  const [sg, task] = splitLast(key) as [string, NounTaskId];
  const noun = nounBySg.get(sg);
  const meta = NOUN_TASKS.find((t) => t.id === task);
  if (!noun || !meta) return null;
  const base = { key, label: meta.label, prompt: noun.sg, hint: noun.ru, explain: <NounTable noun={noun} />, speak: noun.sg };
  if (task === "gender") {
    return {
      ...base,
      label: "Какого рода слово?",
      answers: [noun.g],
      choices: [
        { value: "m", label: "masculin" },
        { value: "f", label: "feminin" },
        { value: "n", label: "neutru" },
      ],
    };
  }
  return { ...base, answers: [nounForm(noun, task)], speakAnswer: nounForm(noun, task) };
}

// ── Прилагательные: «casă|frumos|true» ───────────────────────────────────────

export const randomAdjKey = () => `${pick(NOUNS).sg}|${pick(ADJECTIVES).ms}|${pick([true, false])}`;

export function buildAdj(key: string): Question | null {
  const [sg, ms, pl] = key.split("|");
  const noun = nounBySg.get(sg);
  const adj = adjByMs.get(ms);
  if (!noun || !adj) return null;
  const plural = pl === "true";
  const form = adjFor(adj, noun.g, plural);
  const nounForm = plural ? noun.plDef : noun.sgDef;
  return {
    key,
    label: `Согласуйте прилагательное · ${plural ? "мн.ч." : "ед.ч."}`,
    prompt: (
      <>
        {nounForm} <span className="text-line-strong">___</span> <span className="text-accent">({adj.ms})</span>
      </>
    ),
    hint: `${noun.ru} — ${adj.ru}`,
    answers: [form, `${nounForm} ${form}`],
    speakAnswer: `${nounForm} ${form}`,
    explain: (
      <>
        <div>
          <b>
            {nounForm} {form}
          </b>{" "}
          · {GENDER_LABEL[noun.g]}
          {noun.g === "n" && " — в ед.ч. согласуется как мужской, во мн.ч. как женский"}
        </div>
        <div className="mt-1 opacity-75">
          {adj.ms} · {adj.fs} · {adj.mp} · {adj.fp}
        </div>
      </>
    ),
  };
}

// ── Слова: «n:casă|ru-ro» ─────────────────────────────────────────────────────

export const vocabKey = (id: string, dir: Dir) => `${id}|${dir}`;

export function buildVocab(key: string): Question | null {
  const [id, dir] = splitLast(key);
  const e = entryById.get(id);
  if (!e) return null;
  const note = e.kind === "other" && e.word.note ? <div className="mt-1">{e.word.note}</div> : null;
  if (dir === "ru-ro") {
    const answers = roAnswersFor(e);
    // без дублей «a merge» / «merge»
    const shown = answers.filter((a) => !answers.includes(`a ${a}`));
    return {
      key,
      label: `Переведите на румынский · ${e.tag}`,
      prompt: e.ru,
      answers,
      speakAnswer: e.ro,
      peek: (
        <b className="text-base font-semibold" lang="ro">
          {shown.join(" / ")}
        </b>
      ),
      explain: (
        <>
          {shown.length > 1 && <div>Подходит любой вариант: {shown.join(", ")}</div>}
          {note}
        </>
      ),
    };
  }
  return {
    key,
    label: `Переведите на русский · ${e.tag}`,
    prompt: e.ro,
    answers: ruAnswersFor(e),
    speak: e.ro,
    peek: <b className="text-base font-semibold">{e.ru}</b>,
    explain: (
      <>
        <div>Перевод: {e.ru}</div>
        {note}
      </>
    ),
  };
}

export const entryOfVocabKey = (key: string) => entryById.get(splitLast(key)[0]);

// ── Предложения: «Eu sunt student.|ru-ro» ─────────────────────────────────────

export const sentenceKey = (ro0: string, dir: Dir) => `${ro0}|${dir}`;

export function sentenceOfKey(key: string) {
  const [ro0, dir] = splitLast(key);
  const s = sentenceByRo.get(ro0);
  return s && (dir === "ru-ro" || dir === "ro-ru") ? { s, dir: dir as Dir } : null;
}

/** Упрощённая версия для смешанного повторения: без AI и пословного разбора. */
export function buildSentence(key: string): Question | null {
  const t = sentenceOfKey(key);
  if (!t) return null;
  const toRo = t.dir === "ru-ro";
  const answers = toRo ? t.s.ro : t.s.ru;
  return {
    key,
    label: `Переведите предложение · ${toRo ? "RU → RO" : "RO → RU"}`,
    prompt: <span className="text-3xl sm:text-4xl">{toRo ? t.s.ru[0] : t.s.ro[0]}</span>,
    peekText: { text: toRo ? t.s.ru[0] : t.s.ro[0], lang: toRo ? "ru" : "ro" },
    answers,
    ...(toRo ? { speakAnswer: t.s.ro[0] } : { speak: t.s.ro[0] }),
    explain: (
      <>
        {answers.length > 1 && <div>Варианты: {answers.slice(1).join(" · ")}</div>}
        {t.s.note && <div className="mt-1">Правило: {t.s.note}</div>}
      </>
    ),
  };
}

export const BUILDERS: Record<Mode, (key: string) => Question | null> = {
  verbs: buildVerb,
  nouns: buildNoun,
  adjectives: buildAdj,
  vocab: buildVocab,
  sentences: buildSentence,
};
