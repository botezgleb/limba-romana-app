"use client";

import { useState } from "react";
import type { QuizQuestion } from "@/lib/lessons";
import { RichText } from "./RichText";

/** Детерминированное перемешивание (одинаково на сервере и клиенте): правильный ответ не всегда на одном месте. */
function shuffleKey(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

function shuffled(qq: QuizQuestion): QuizQuestion {
  const order = qq.options.map((_, j) => j).sort((a, b) => shuffleKey(qq.q + qq.options[a]) - shuffleKey(qq.q + qq.options[b]));
  return { ...qq, options: order.map((j) => qq.options[j]), answer: order.indexOf(qq.answer) };
}

export function Quiz({ questions: source }: { questions: QuizQuestion[] }) {
  const [questions] = useState(() => source.map(shuffled));
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null));
  const answered = picked.filter((x) => x !== null).length;
  const correct = picked.filter((x, i) => x === questions[i].answer).length;

  return (
    <div className="space-y-4">
      {questions.map((qq, i) => {
        const choice = picked[i];
        return (
          <div key={i} className="rounded-xl border border-stone-200 bg-white p-4">
            <div className="font-medium text-stone-900">
              {i + 1}. <RichText text={qq.q} />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {qq.options.map((opt, j) => {
                let cls = "border-stone-300 bg-white hover:border-blue-700";
                if (choice !== null && j === qq.answer) cls = "border-emerald-500 bg-emerald-50 text-emerald-900";
                else if (choice === j) cls = "border-rose-400 bg-rose-50 text-rose-900";
                else if (choice !== null) cls = "border-stone-200 bg-white opacity-60";
                return (
                  <button
                    key={j}
                    disabled={choice !== null}
                    onClick={() => setPicked((p) => p.map((x, k) => (k === i ? j : x)))}
                    className={`rounded-lg border-2 px-3 py-1.5 text-left transition-colors ${cls}`}
                  >
                    <RichText text={opt} />
                  </button>
                );
              })}
            </div>
            {choice !== null && (
              <div className={`mt-3 text-sm ${choice === qq.answer ? "text-emerald-800" : "text-rose-800"}`}>
                {choice === qq.answer ? "Верно!" : "Неверно."} {qq.explain && <RichText text={qq.explain} />}
              </div>
            )}
          </div>
        );
      })}
      {answered === questions.length && (
        <div className="flex items-center gap-4 rounded-xl bg-blue-50 px-4 py-3 text-blue-950">
          <span>
            Результат: <b>{correct}</b> из {questions.length}
            {correct === questions.length ? " — отлично! 🎉" : ""}
          </span>
          <button onClick={() => setPicked(questions.map(() => null))} className="ml-auto text-sm underline-offset-2 hover:underline">
            Пройти ещё раз
          </button>
        </div>
      )}
    </div>
  );
}
