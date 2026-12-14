"use client";

import { useRef, useState, type ReactNode } from "react";
import { checkAnswer, type CheckResult } from "@/lib/text";
import { AnswerInput } from "./AnswerInput";
import { Toggle } from "./Chips";
import { StatsBar } from "./StatsBar";
import { useLocalStorage, useStats } from "./hooks";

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
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="text-xs font-semibold uppercase tracking-wider text-blue-800">{question.label}</div>
        <div className="mt-3 text-2xl font-semibold text-stone-900 sm:text-3xl">{question.prompt}</div>
        {question.hint && <div className="mt-1 text-stone-500">{question.hint}</div>}

        <div className="mt-6">
          {question.choices ? (
            <div className="flex flex-wrap gap-2">
              {question.choices.map((c) => {
                const isAnswer = question.answers.includes(c.value);
                const picked = feedback?.given === c.value;
                let cls = "border-stone-300 bg-white hover:border-blue-700";
                if (feedback && isAnswer) cls = "border-emerald-500 bg-emerald-50 text-emerald-900";
                else if (feedback && picked) cls = "border-rose-400 bg-rose-50 text-rose-900";
                return (
                  <button
                    key={c.value}
                    onClick={() => submit(c.value)}
                    disabled={!!feedback}
                    className={`rounded-xl border-2 px-5 py-3 text-lg transition-colors ${cls}`}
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
              placeholder="Введите ответ и нажмите Enter"
              tone={tone}
            />
          )}
        </div>

        {feedback && <FeedbackBox feedback={feedback} question={question} strict={strict} />}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {feedback ? (
            <button autoFocus onClick={next} className="rounded-xl bg-blue-800 px-5 py-2.5 font-medium text-white hover:bg-blue-900">
              Дальше →
            </button>
          ) : (
            <>
              {!question.choices && (
                <button onClick={() => submit(input)} className="rounded-xl bg-blue-800 px-5 py-2.5 font-medium text-white hover:bg-blue-900">
                  Проверить
                </button>
              )}
              <button onClick={skip} className="rounded-xl px-4 py-2.5 text-stone-600 hover:bg-stone-100">
                Не знаю
              </button>
            </>
          )}
          <span className="ml-auto text-xs text-stone-400">Enter — проверить / дальше</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <StatsBar stats={stats} onReset={reset} />
        <Toggle checked={strict} onChange={setStrict} label="Строго проверять диакритику" />
      </div>
    </div>
  );
}

function FeedbackBox({ feedback, question, strict }: { feedback: Feedback; question: Question; strict: boolean }) {
  const main = question.choices?.find((c) => c.value === question.answers[0])?.label ?? question.answers[0];
  return (
    <div className={`mt-4 rounded-xl px-4 py-3 ${feedback.ok ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-900"}`}>
      <div className="font-medium">
        {feedback.result === "correct" && "Верно!"}
        {feedback.result === "diacritics" && (strict ? "Почти: ошибка в диакритике." : "Верно, но проверь диакритику.")}
        {feedback.result === "wrong" && (feedback.given ? "Неверно." : "Правильный ответ:")}
      </div>
      {feedback.result !== "correct" && (
        <div className="mt-1">
          Ответ: <b>{main}</b>
        </div>
      )}
      {question.explain && <div className="mt-2 text-sm opacity-90">{question.explain}</div>}
    </div>
  );
}
