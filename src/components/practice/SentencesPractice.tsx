"use client";

import { useRef, useState } from "react";
import { SENTENCES, type Sentence } from "@/lib/sentences";
import { cardId, chooseKey, statusOf } from "@/lib/srs";
import { checkAnswer, pick, wordDiff, type CheckResult } from "@/lib/text";
import { AnswerInput } from "../AnswerInput";
import { Chips, FieldLabel, Toggle } from "../Chips";
import { Corners, Panel } from "../ui/Panel";
import { btnGhost, btnPrimary } from "../ui/styles";
import { StatsBar } from "../StatsBar";
import { useLocalStorage, useStats } from "../hooks";
import { PeekText } from "../Peek";
import { SpeakButton, speak, useVoiceState } from "../Speak";
import { getDeck, recordReview } from "../srsStore";
import { sentenceKey, sentenceOfKey, type Dir } from "./tasks";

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
      <Panel title="Настройки" index="01" bodyClassName="flex flex-wrap gap-x-10 gap-y-5 p-5 sm:px-6">
        <div>
          <FieldLabel>Направление</FieldLabel>
          <Chips
            options={[
              { id: "ru-ro", label: "RU → RO" },
              { id: "ro-ru", label: "RO → RU" },
            ]}
            selected={dirs}
            onChange={setDirs}
          />
        </div>
        <div>
          <FieldLabel>Уровень</FieldLabel>
          <Chips options={(["1", "2", "3"] as Level[]).map((l) => ({ id: l, label: LEVEL_LABEL[l] }))} selected={levels} onChange={setLevels} />
        </div>
      </Panel>
      <SentenceDrill key={`${dirs.join()}|${levels.join()}`} pool={pool} dirs={dirs} />
    </div>
  );
}

function makeTask(pool: Sentence[], dirs: Dir[], avoid?: string) {
  const deck = getDeck();
  const now = Date.now();
  const inPool = new Set(pool.map((s) => s.ro[0]));
  const key = chooseKey({
    deck,
    mode: "sentences",
    now,
    random: () => sentenceKey(pick(pool).ro[0], pick(dirs)),
    accepts: (k) => {
      const t = sentenceOfKey(k);
      return !!t && inPool.has(t.s.ro[0]) && dirs.includes(t.dir);
    },
    avoid,
  });
  const t = sentenceOfKey(key) ?? { s: pool[0], dir: dirs[0] };
  return { ...t, key, status: statusOf(deck[cardId("sentences", key)], now) };
}

function SentenceDrill({ pool, dirs }: { pool: Sentence[]; dirs: Dir[] }) {
  const [task, setTask] = useState(() => makeTask(pool, dirs));
  const [input, setInput] = useState("");
  const [fb, setFb] = useState<Feedback | null>(null);
  const [round, setRound] = useState(1);
  const [strict, setStrict] = useLocalStorage("ro:strictDiacritics", false);
  const [peekOn, setPeekOn] = useLocalStorage("ro:peek", true);
  const [autoSpeak, setAutoSpeak] = useLocalStorage("ro:autoSpeak", false);
  const voice = useVoiceState();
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
    if (autoSpeak && task.dir === "ru-ro") speak(match);
  }

  function next() {
    if (fb) {
      record(fb.ok);
      recordReview("sentences", task.key, fb.ok);
    }
    setTask(makeTask(pool, dirs, task.key));
    setInput("");
    setFb(null);
    setRound((r) => r + 1);
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  function giveUp() {
    setFb({ result: "wrong", match: answers[0], ok: false });
    if (autoSpeak && task.dir === "ru-ro") speak(answers[0]);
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
  const secondary = "rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm text-ink-soft transition hover:border-accent hover:text-accent disabled:opacity-60";

  return (
    <div className="space-y-4">
      <Panel title="Перевод" index={`№ ${String(round).padStart(3, "0")}`} bodyClassName="p-6 sm:p-10">
        <div key={round} className="animate-rise">
          <div className="mono-label flex items-center gap-2 text-accent">
            {task.dir === "ru-ro" ? "RU → RO" : "RO → RU"}
            <span className="text-line-strong">/</span>
            <span className="text-muted">{LEVEL_LABEL[String(task.s.level) as Level]}</span>
            <span className="flex gap-0.5">
              {[1, 2, 3].map((l) => (
                <span key={l} className={`h-1.5 w-3 rounded-full ${l <= task.s.level ? "bg-accent" : "bg-line"}`} />
              ))}
            </span>
            {task.status === "due" && <span className="rounded-full border border-accent/40 bg-accent-soft px-2 py-0.5 text-[10px] text-accent">повтор</span>}
            {task.status === "mistake" && <span className="rounded-full border border-bad/40 bg-bad-soft px-2 py-0.5 text-[10px] text-bad">ошибка</span>}
          </div>
          <div className="mt-4 text-3xl font-semibold leading-tight tracking-[-0.03em] text-ink sm:text-4xl" lang={task.dir === "ru-ro" ? "ru" : "ro"}>
            {peekOn && !fb ? <PeekText text={source} lang={task.dir === "ru-ro" ? "ru" : "ro"} /> : source}
            {task.dir === "ro-ru" && <SpeakButton text={source} className="ml-3 align-[0.15em] text-[0.6em]" />}
          </div>
        </div>

        <div className="mt-8">
          <AnswerInput
            ref={inputRef}
            multiline
            value={input}
            onChange={setInput}
            onEnter={check}
            disabled={!!fb}
            diacritics={task.dir === "ru-ro"}
            placeholder="Ваш перевод…"
            tone={tone}
          />
        </div>

        {fb && (
          <div className={`mt-6 animate-rise space-y-3 border-l-2 py-3 pl-5 pr-4 ${fb.ok ? "border-good bg-good-soft/60" : "border-bad bg-bad-soft/60"}`}>
            <div className={`mono-label ${fb.ok ? "text-good" : "text-bad"}`}>
              {fb.result === "correct" && "✓ Верно"}
              {fb.result === "diacritics" && (strict ? "≈ Ошибка в диакритике" : "✓ Верно — проверьте диакритику")}
              {fb.result === "wrong" && (input ? (fb.ok ? "✓ Засчитано" : "✕ Не совпадает с эталоном") : "→ Вариант перевода")}
            </div>
            {fb.result !== "correct" && input && <Diff input={input} answer={fb.match} />}
            {fb.result === "correct" && task.dir === "ru-ro" && (
              <div className="flex items-center gap-2 text-ink-soft">
                {fb.match}
                <SpeakButton text={fb.match} className="text-lg" />
              </div>
            )}
            {fb.result !== "correct" && (
              <div className="flex items-center gap-2 text-xl font-medium tracking-tight text-ink">
                {fb.match}
                {task.dir === "ru-ro" && <SpeakButton text={fb.match} className="text-lg" />}
              </div>
            )}
            {answers.length > 1 && (
              <div className="text-sm text-ink-soft">
                <span className="mono-label mr-2 text-[10px] text-muted">ещё</span>
                {answers.filter((a) => a !== fb.match).join(" · ")}
              </div>
            )}
            {task.s.note && (
              <div className="text-sm text-ink-soft">
                <span className="mono-label mr-2 text-[10px] text-accent">правило</span>
                {task.s.note}
              </div>
            )}

            {fb.ai && (
              <div className="relative mt-2 rounded-[3px] border border-line bg-surface p-4 text-ink">
                <Corners />
                <div className="mono-label flex items-center gap-2 text-accent">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  AI ·{" "}
                  {fb.ai.verdict === "correct" ? "перевод правильный" : fb.ai.verdict === "minor" ? "мелкие ошибки" : "есть ошибки"}
                </div>
                <div className="mt-2 text-sm leading-relaxed">{fb.ai.feedback}</div>
                {fb.ai.verdict !== "correct" && fb.ai.corrected && (
                  <div className="mt-2 text-sm">
                    <span className="mono-label mr-2 text-[10px] text-muted">исправлено</span>
                    <b>{fb.ai.corrected}</b>
                  </div>
                )}
              </div>
            )}
            {fb.aiError && <div className="text-sm text-ink-soft">AI недоступен: {fb.aiError}</div>}

            {fb.result === "wrong" && input && (
              <div className="flex flex-wrap gap-2 pt-1">
                {!fb.ai && (
                  <button onClick={askAi} disabled={fb.aiLoading} className={secondary}>
                    {fb.aiLoading ? "Проверяю…" : "✦ Проверить с AI"}
                  </button>
                )}
                {!fb.ok && (
                  <button onClick={() => setFb({ ...fb, ok: true })} className={secondary}>
                    Мой перевод тоже верный
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-3">
          {fb ? (
            <button autoFocus onClick={next} className={btnPrimary}>
              Дальше →
            </button>
          ) : (
            <>
              <button onClick={check} className={btnPrimary}>
                Проверить
              </button>
              <button onClick={giveUp} className={btnGhost}>
                Показать ответ
              </button>
            </>
          )}
          <span className="mono-label ml-auto hidden text-[10px] text-muted sm:inline">
            <kbd className="rounded-[3px] border border-line bg-paper px-1.5 py-0.5 font-mono">Shift+Enter</kbd> новая строка
          </span>
        </div>
      </Panel>

      <StatsBar
        stats={stats}
        onReset={reset}
        right={
          <div className="flex flex-wrap gap-x-8 gap-y-3">
            <Toggle checked={strict} onChange={setStrict} label="Строго проверять диакритику" />
            <Toggle checked={peekOn} onChange={setPeekOn} label="Подсказка при наведении" />
            {voice !== "unsupported" && <Toggle checked={autoSpeak} onChange={setAutoSpeak} label="Озвучивать ответ" />}
          </div>
        }
      />
    </div>
  );
}

function Diff({ input, answer }: { input: string; answer: string }) {
  const tokens = wordDiff(input, answer);
  return (
    <div className="flex flex-wrap gap-1.5 font-mono text-sm">
      {tokens.map((t, i) => (
        <span
          key={i}
          title={{ same: "", close: "ошибка в диакритике", extra: "лишнее / неверное слово", missing: "пропущено" }[t.kind]}
          className={
            {
              same: "px-0.5 text-ink-soft",
              close: "rounded-[3px] bg-warn-soft px-1.5 text-warn ring-1 ring-warn/25",
              extra: "rounded-[3px] bg-bad/10 px-1.5 text-bad line-through decoration-bad/60",
              missing: "rounded-[3px] bg-good/10 px-1.5 text-good ring-1 ring-good/25",
            }[t.kind]
          }
        >
          {t.text}
        </span>
      ))}
    </div>
  );
}
