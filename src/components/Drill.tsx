"use client";

import { useRef, useState, type ReactNode } from "react";
import { checkAnswer, type CheckResult } from "@/lib/text";
import { AnswerInput } from "./AnswerInput";
import { Toggle } from "./Chips";
import { StatsBar } from "./StatsBar";
import { useLocalStorage, useStats } from "./hooks";
import { Panel } from "./ui/Panel";
import { btnGhost, btnPrimary } from "./ui/styles";

export type Question = {
  key: string;
  /** Небольшая подпись над заданием (тип упражнения). */
  label: ReactNode;
  /** Само задание. */
  prompt: ReactNode;
  /** Перевод / подсказка под заданием. */
  hint?: ReactNode;
  answers: string[];
  /** Если задан — вместо поля ввода кнопки выбора. */
  choices?: { value: string; label: string }[];
  /** Пояснение после ответа. */
  explain?: ReactNode;
};

type Feedback = { result: CheckResult; ok: boolean; given: string };

export function Drill({ mode, generate }: { mode: string; generate: () => Question }) {
  const [question, setQuestion] = useState<Question>(generate);
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [round, setRound] = useState(1);
  const [strict, setStrict] = useLocalStorage("ro:strictDiacritics", false);
  const { stats, record, reset } = useStats(mode);
  const inputRef = useRef<{ focus: () => void }>(null);

  function submit(value: string) {
    if (feedback) return next();
    if (!value.trim()) return;
    const { result } = checkAnswer(value, question.answers);
    const ok = result === "correct" || (result === "diacritics" && !strict);
    setFeedback({ result, ok, given: value });
    record(ok);
  }

  function next() {
    let q = generate();
    for (let i = 0; i < 6 && q.key === question.key; i++) q = generate();
    setQuestion(q);
    setInput("");
    setFeedback(null);
    setRound((r) => r + 1);
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  function skip() {
    if (feedback) return next();
    setFeedback({ result: "wrong", ok: false, given: "" });
    record(false);
  }

  const tone = !feedback ? "neutral" : feedback.ok ? "good" : "bad";

  return (
    <div className="space-y-4">
      <Panel title="Задание" index={`№ ${String(round).padStart(3, "0")}`} bodyClassName="p-6 sm:p-10">
        <div key={question.key + round} className="animate-rise">
          <div className="mono-label text-accent">{question.label}</div>
          <div className="mt-4 text-4xl font-semibold tracking-[-0.03em] text-ink sm:text-5xl" lang="ro">
            {question.prompt}
          </div>
          {question.hint && <div className="mt-2 text-lg text-muted">{question.hint}</div>}
        </div>

        <div className="mt-8">
          {question.choices ? (
            <div className="flex flex-wrap gap-2">
              {question.choices.map((c) => {
                const isAnswer = question.answers.includes(c.value);
                const picked = feedback?.given === c.value;
                let cls = "border-line-strong bg-surface text-ink hover:-translate-y-px hover:border-accent hover:text-accent";
                if (feedback && isAnswer) cls = "border-good bg-good-soft text-good";
                else if (feedback && picked) cls = "border-bad bg-bad-soft text-bad";
                else if (feedback) cls = "border-line bg-surface text-muted";
                return (
                  <button
                    key={c.value}
                    onClick={() => submit(c.value)}
                    disabled={!!feedback}
                    className={`rounded-[3px] border px-6 py-3.5 text-lg transition ${cls}`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          ) : (
            <AnswerInput
              ref={inputRef}
              value={input}
              onChange={setInput}
              onEnter={() => submit(input)}
              disabled={!!feedback}
              placeholder="Ваш ответ…"
              tone={tone}
            />
          )}
        </div>

        {feedback && <FeedbackBox feedback={feedback} question={question} strict={strict} />}

        <div className="mt-8 flex flex-wrap items-center gap-3">
          {feedback ? (
            <button autoFocus onClick={next} className={btnPrimary}>
              Дальше →
            </button>
          ) : (
            <>
              {!question.choices && (
                <button onClick={() => submit(input)} className={btnPrimary}>
                  Проверить
                </button>
              )}
              <button onClick={skip} className={btnGhost}>
                Не знаю
              </button>
            </>
          )}
          <span className="mono-label ml-auto hidden text-[10px] text-muted sm:inline">
            <kbd className="rounded-[3px] border border-line bg-paper px-1.5 py-0.5 font-mono">Enter</kbd> проверить / дальше
          </span>
        </div>
      </Panel>

      <StatsBar stats={stats} onReset={reset} right={<Toggle checked={strict} onChange={setStrict} label="Строго проверять диакритику" />} />
    </div>
  );
}

export function FeedbackBox({ feedback, question, strict }: { feedback: Feedback; question: Question; strict: boolean }) {
  const main = question.choices?.find((c) => c.value === question.answers[0])?.label ?? question.answers[0];
  return (
    <div
      className={`mt-6 animate-rise border-l-2 py-3 pl-5 pr-4 ${
        feedback.ok ? "border-good bg-good-soft/60" : "border-bad bg-bad-soft/60"
      }`}
    >
      <div className={`mono-label ${feedback.ok ? "text-good" : "text-bad"}`}>
        {feedback.result === "correct" && "✓ Верно"}
        {feedback.result === "diacritics" && (strict ? "≈ Ошибка в диакритике" : "✓ Верно — проверьте диакритику")}
        {feedback.result === "wrong" && (feedback.given ? "✕ Неверно" : "→ Правильный ответ")}
      </div>
      {feedback.result !== "correct" && (
        <div className="mt-1.5 text-xl font-medium tracking-tight text-ink" lang="ro">
          {main}
        </div>
      )}
      {question.explain && <div className="mt-3 text-sm leading-relaxed text-ink-soft">{question.explain}</div>}
    </div>
  );
}
