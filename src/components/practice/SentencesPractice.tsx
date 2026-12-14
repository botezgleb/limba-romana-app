"use client";

import { useRef, useState } from "react";
import { SENTENCES, type Sentence } from "@/lib/sentences";
import { checkAnswer, wordDiff, type CheckResult } from "@/lib/text";
import { AnswerInput } from "../AnswerInput";
import { Chips, Toggle } from "../Chips";
import { StatsBar } from "../StatsBar";
import { useLocalStorage, useStats } from "../hooks";

type Dir = "ru-ro" | "ro-ru";
type Level = "1" | "2" | "3";

type AiResult = { verdict: "correct" | "minor" | "wrong"; feedback: string; corrected: string };
type Feedback = { result: CheckResult; match: string; ok: boolean; ai?: AiResult; aiError?: string; aiLoading?: boolean };

const LEVEL_LABEL: Record<Level, string> = { "1": "Простые", "2": "Средние", "3": "Сложные" };

export function SentencesPractice() {
  const [dirs, setDirs] = useLocalStorage<Dir[]>("ro:sent:dirs", ["ru-ro"]);
  const [levels, setLevels] = useLocalStorage<Level[]>("ro:sent:levels", ["1", "2"]);
  const pool = SENTENCES.filter((s) => levels.includes(String(s.level) as Level));

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap gap-x-8 gap-y-3">
        <div className="space-y-2">
          <div className="text-sm font-medium text-stone-700">Направление</div>
          <Chips
            options={[
              { id: "ru-ro", label: "RU → RO" },
              { id: "ro-ru", label: "RO → RU" },
            ]}
            selected={dirs}
            onChange={setDirs}
          />
        </div>
        <div className="space-y-2">
          <div className="text-sm font-medium text-stone-700">Уровень</div>
          <Chips options={(["1", "2", "3"] as Level[]).map((l) => ({ id: l, label: LEVEL_LABEL[l] }))} selected={levels} onChange={setLevels} />
        </div>
      </section>
      <SentenceDrill key={`${dirs.join()}|${levels.join()}`} pool={pool} dirs={dirs} />
    </div>
  );
}

function makeTask(pool: Sentence[], dirs: Dir[], avoid?: Sentence) {
  let s = pool[Math.floor(Math.random() * pool.length)];
  for (let i = 0; i < 6 && s === avoid && pool.length > 1; i++) s = pool[Math.floor(Math.random() * pool.length)];
  const dir = dirs[Math.floor(Math.random() * dirs.length)];
  return { s, dir };
}

function SentenceDrill({ pool, dirs }: { pool: Sentence[]; dirs: Dir[] }) {
  const [task, setTask] = useState(() => makeTask(pool, dirs));
  const [input, setInput] = useState("");
  const [fb, setFb] = useState<Feedback | null>(null);
  const [strict, setStrict] = useLocalStorage("ro:strictDiacritics", false);
  const { stats, record, reset } = useStats("sentences");
  const inputRef = useRef<{ focus: () => void }>(null);

  const source = task.dir === "ru-ro" ? task.s.ru[0] : task.s.ro[0];
  const answers = task.dir === "ru-ro" ? task.s.ro : task.s.ru;

  function check() {
    if (fb) return next();
    if (!input.trim()) return;
    const { result, match } = checkAnswer(input, answers);
    const ok = result === "correct" || (result === "diacritics" && !strict);
    setFb({ result, match, ok });
  }

  function next() {
    if (fb) record(fb.ok);
    setTask(makeTask(pool, dirs, task.s));
    setInput("");
    setFb(null);
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  function giveUp() {
    setFb({ result: "wrong", match: answers[0], ok: false });
  }

  async function askAi() {
    if (!fb) return;
    setFb({ ...fb, aiLoading: true, aiError: undefined });
    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ direction: task.dir, source, answer: input, references: answers }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Ошибка сервера");
      const ai = data as AiResult;
      setFb((f) => f && { ...f, aiLoading: false, ai, ok: f.ok || ai.verdict !== "wrong" });
    } catch (e) {
      setFb((f) => f && { ...f, aiLoading: false, aiError: e instanceof Error ? e.message : String(e) });
    }
  }

  const tone = !fb ? "neutral" : fb.ok ? "good" : "bad";

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="text-xs font-semibold uppercase tracking-wider text-blue-800">
          {task.dir === "ru-ro" ? "Переведите на румынский" : "Переведите на русский"} · {LEVEL_LABEL[String(task.s.level) as Level]}
        </div>
        <div className="mt-3 text-2xl font-semibold text-stone-900 sm:text-3xl">{source}</div>

        <div className="mt-6">
          <AnswerInput
            ref={inputRef}
            multiline
            value={input}
            onChange={setInput}
            onEnter={check}
            disabled={!!fb}
            diacritics={task.dir === "ru-ro"}
            placeholder="Ваш перевод… (Enter — проверить)"
            tone={tone}
          />
        </div>

        {fb && (
          <div className={`mt-4 space-y-2 rounded-xl px-4 py-3 ${fb.ok ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-900"}`}>
            <div className="font-medium">
              {fb.result === "correct" && "Верно!"}
              {fb.result === "diacritics" && (strict ? "Почти: ошибка в диакритике." : "Верно, но проверь диакритику.")}
              {fb.result === "wrong" && (input ? (fb.ok ? "Засчитано." : "Не совпадает с эталоном.") : "Вариант перевода:")}
            </div>
            {fb.result !== "correct" && input && <Diff input={input} answer={fb.match} />}
            {fb.result !== "correct" && (
              <div>
                Эталон: <b>{fb.match}</b>
              </div>
            )}
            {answers.length > 1 && (
              <div className="text-sm opacity-75">Другие варианты: {answers.filter((a) => a !== fb.match).join(" · ")}</div>
            )}
            {task.s.note && <div className="text-sm opacity-90">💡 {task.s.note}</div>}

            {fb.ai && (
              <div className="mt-2 rounded-lg bg-white/70 p-3 text-stone-800">
                <div className="font-medium">
                  AI:{" "}
                  {fb.ai.verdict === "correct" ? "перевод правильный" : fb.ai.verdict === "minor" ? "в целом верно, есть мелкие ошибки" : "есть ошибки"}
                </div>
                <div className="mt-1 text-sm">{fb.ai.feedback}</div>
                {fb.ai.verdict !== "correct" && fb.ai.corrected && (
                  <div className="mt-1 text-sm">
                    Исправленный вариант: <b>{fb.ai.corrected}</b>
                  </div>
                )}
              </div>
            )}
            {fb.aiError && <div className="text-sm">AI недоступен: {fb.aiError}</div>}

            {fb.result === "wrong" && input && (
              <div className="flex flex-wrap gap-2 pt-1">
                {!fb.ai && (
                  <button
                    onClick={askAi}
                    disabled={fb.aiLoading}
                    className="rounded-lg border border-current/30 bg-white px-3 py-1.5 text-sm text-stone-800 hover:bg-stone-50 disabled:opacity-60"
                  >
                    {fb.aiLoading ? "Проверяю…" : "✨ Проверить с AI"}
                  </button>
                )}
                {!fb.ok && (
                  <button
                    onClick={() => setFb({ ...fb, ok: true })}
                    className="rounded-lg border border-current/30 bg-white px-3 py-1.5 text-sm text-stone-800 hover:bg-stone-50"
                  >
                    Мой перевод тоже верный — засчитать
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {fb ? (
            <button autoFocus onClick={next} className="rounded-xl bg-blue-800 px-5 py-2.5 font-medium text-white hover:bg-blue-900">
              Дальше →
            </button>
          ) : (
            <>
              <button onClick={check} className="rounded-xl bg-blue-800 px-5 py-2.5 font-medium text-white hover:bg-blue-900">
                Проверить
              </button>
              <button onClick={giveUp} className="rounded-xl px-4 py-2.5 text-stone-600 hover:bg-stone-100">
                Показать ответ
              </button>
            </>
          )}
          <span className="ml-auto text-xs text-stone-400">Shift+Enter — новая строка</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <StatsBar stats={stats} onReset={reset} />
        <Toggle checked={strict} onChange={setStrict} label="Строго проверять диакритику" />
      </div>
    </div>
  );
}

function Diff({ input, answer }: { input: string; answer: string }) {
  const tokens = wordDiff(input, answer);
  return (
    <div className="flex flex-wrap gap-1 text-base">
      {tokens.map((t, i) => (
        <span
          key={i}
          title={{ same: "", close: "ошибка в диакритике", extra: "лишнее / неверное слово", missing: "пропущено" }[t.kind]}
          className={
            {
              same: "text-stone-800",
              close: "rounded bg-amber-100 px-1 text-amber-900",
              extra: "rounded bg-rose-200 px-1 text-rose-900 line-through",
              missing: "rounded bg-emerald-200 px-1 text-emerald-900",
            }[t.kind]
          }
        >
          {t.text}
        </span>
      ))}
    </div>
  );
}
