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
    <div className="divide-y divide-line">
      {questions.map((qq, i) => {
        const choice = picked[i];
        return (
          <div key={i} className="py-5 first:pt-0">
            <div className="flex gap-3 font-medium text-ink">
              <span className="mono-label pt-1 text-accent">{String(i + 1).padStart(2, "0")}</span>
              <span>
                <RichText text={qq.q} />
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 pl-8">
              {qq.options.map((opt, j) => {
                let cls = "border-line-strong bg-surface hover:-translate-y-px hover:border-accent";
                if (choice !== null && j === qq.answer) cls = "border-good bg-good-soft text-good";
                else if (choice === j) cls = "border-bad bg-bad-soft text-bad";
                else if (choice !== null) cls = "border-line bg-surface opacity-60";
                return (
                  <button
                    key={j}
                    disabled={choice !== null}
                    onClick={() => setPicked((p) => p.map((x, k) => (k === i ? j : x)))}
                    className={`rounded-[3px] border px-3.5 py-2 text-left text-[15px] transition ${cls}`}
                  >
                    <RichText text={opt} />
                  </button>
                );
              })}
            </div>
            {choice !== null && (
              <div className={`mt-3 pl-8 text-sm ${choice === qq.answer ? "text-good" : "text-bad"}`}>
                {choice === qq.answer ? "Верно!" : "Неверно."} {qq.explain && <RichText text={qq.explain} />}
              </div>
            )}
          </div>
        );
      })}
      {answered === questions.length && (
        <div className="mt-2 flex items-center gap-4 border-l-2 border-accent bg-accent-soft/70 px-4 py-3 text-ink">
          <span>
            Результат: <b>{correct}</b> из {questions.length}
            {correct === questions.length ? " — отлично! 🎉" : ""}
          </span>
          <button onClick={() => setPicked(questions.map(() => null))} className="mono-label ml-auto text-accent transition hover:text-ink">
            Пройти ещё раз
          </button>
        </div>
      )}
    </div>
  );
}
