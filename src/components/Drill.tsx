"use client";

import { useRef, useState, type ReactNode } from "react";
import { cardId, chooseKey, statusOf, type Status } from "@/lib/srs";
import { checkAnswer, type CheckResult } from "@/lib/text";
import { AnswerInput } from "./AnswerInput";
import { Toggle } from "./Chips";
import { StatsBar } from "./StatsBar";
import { useLocalStorage, useStats } from "./hooks";
import { Peek, PeekText } from "./Peek";
import { SpeakButton, speak, useVoiceState } from "./Speak";
import { getDeck, recordReview } from "./srsStore";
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
  /** Подсказка при наведении на задание целиком — это почти ответ, поэтому задание вернётся на повторение. */
  peek?: ReactNode;
  /** Текст задания, где можно подсмотреть перевод отдельных слов (без штрафа). Заменяет prompt. */
  peekText?: { text: string; lang: "ro" | "ru" };
  /** Румынский текст задания — можно послушать до ответа. */
  speak?: string;
  /** Румынский правильный ответ — озвучивается после ответа. */
  speakAnswer?: string;
};

type Feedback = { result: CheckResult; ok: boolean; given: string; peeked?: boolean };

/** Задание вместе с режимом (для карточки повторения) и её состоянием на момент показа. */
export type Item = { mode: string; question: Question; status: Status };

/** Выбор следующего задания режима с учётом интервального повторения. */
export function practiceNext(
  mode: string,
  random: () => string,
  accepts: (key: string) => boolean,
  build: (key: string) => Question | null,
) {
  return (avoid?: string): Item | null => {
    const deck = getDeck();
    const now = Date.now();
    for (let i = 0; i < 8; i++) {
      const key = chooseKey({ deck, mode, now, random, accepts, avoid });
      const question = build(key);
      if (question) return { mode, question, status: statusOf(deck[cardId(mode, key)], now) };
    }
    return null;
  };
}

const STATUS_BADGE: Record<Status, { label: string; cls: string } | null> = {
  new: { label: "новое", cls: "border-line-strong text-muted" },
  due: { label: "повтор", cls: "border-accent/40 bg-accent-soft text-accent" },
  mistake: { label: "ошибка", cls: "border-bad/40 bg-bad-soft text-bad" },
  known: null,
};

export function Drill({
  statsMode,
  next: nextItem,
  onResult,
  empty,
  peekable = false,
}: {
  /** ключ статистики (ro:stats:…) */
  statsMode: string;
  next: (avoidKey?: string) => Item | null;
  onResult?: (item: Item, ok: boolean) => void;
  /** что показать, когда заданий больше нет */
  empty?: ReactNode;
  /** показать переключатель подсказок при наведении */
  peekable?: boolean;
}) {
  const [item, setItem] = useState<Item | null>(() => nextItem());
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [round, setRound] = useState(1);
  const [strict, setStrict] = useLocalStorage("ro:strictDiacritics", false);
  const [peekOn, setPeekOn] = useLocalStorage("ro:peek", true);
  const [peeked, setPeeked] = useState(false);
  const [autoSpeak, setAutoSpeak] = useLocalStorage("ro:autoSpeak", false);
  const voice = useVoiceState();
  const { stats, record, reset } = useStats(statsMode);
  const inputRef = useRef<{ focus: () => void }>(null);

  function answer(ok: boolean, result: CheckResult, given: string) {
    if (!item) return;
    // Подсмотренный ответ не считается выученным: задание вернётся на повторение.
    const counted = ok && !peeked;
    setFeedback({ result, ok, given, peeked: ok && peeked });
    if (autoSpeak && item.question.speakAnswer) speak(item.question.speakAnswer);
    record(counted);
    recordReview(item.mode, item.question.key, counted);
    onResult?.(item, counted);
  }

  function submit(value: string) {
    if (feedback) return next();
    if (!item || !value.trim()) return;
    const { result } = checkAnswer(value, item.question.answers);
    answer(result === "correct" || (result === "diacritics" && !strict), result, value);
  }

  function next() {
    setItem(nextItem(item?.question.key));
    setInput("");
    setFeedback(null);
    setPeeked(false);
    setRound((r) => r + 1);
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  function skip() {
    if (feedback) return next();
    answer(false, "wrong", "");
  }

  const statsBar = (
    <StatsBar
      stats={stats}
      onReset={reset}
      right={
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          <Toggle checked={strict} onChange={setStrict} label="Строго проверять диакритику" />
          {peekable && <Toggle checked={peekOn} onChange={setPeekOn} label="Подсказка при наведении" />}
          {voice !== "unsupported" && <Toggle checked={autoSpeak} onChange={setAutoSpeak} label="Озвучивать ответ" />}
        </div>
      }
    />
  );

  if (!item) {
    return (
      <div className="space-y-4">
        <Panel title="Задание" index="—" bodyClassName="p-6 sm:p-10">
          {empty ?? <div className="text-lg text-ink-soft">Заданий нет — измените настройки.</div>}
        </Panel>
        {statsBar}
      </div>
    );
  }

  const { question } = item;
  const badge = STATUS_BADGE[item.status];
  const tone = !feedback ? "neutral" : feedback.ok ? "good" : "bad";

  return (
    <div className="space-y-4">
      <Panel title="Задание" index={`№ ${String(round).padStart(3, "0")}`} bodyClassName="p-6 sm:p-10">
        <div key={question.key + round} className="animate-rise">
          <div className="mono-label flex flex-wrap items-center gap-2 text-accent">
            {question.label}
            {badge && <span className={`rounded-full border px-2 py-0.5 text-[10px] ${badge.cls}`}>{badge.label}</span>}
          </div>
          <div className="mt-4 text-4xl font-semibold tracking-[-0.03em] text-ink sm:text-5xl" lang="ro">
            {peekOn && !feedback && question.peekText ? (
              <PeekText text={question.peekText.text} lang={question.peekText.lang} />
            ) : peekOn && !feedback && question.peek ? (
              <Peek content={question.peek} onOpen={() => setPeeked(true)}>
                {question.prompt}
              </Peek>
            ) : (
              question.prompt
            )}
            {question.speak && <SpeakButton text={question.speak} className="ml-3 align-[0.15em] text-[0.55em]" />}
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

      {statsBar}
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
        {feedback.peeked && " · с подсказкой — слово вернётся на повторение"}
        {feedback.result === "wrong" && (feedback.given ? "✕ Неверно" : "→ Правильный ответ")}
      </div>
      {(feedback.result !== "correct" || question.speakAnswer) && (
        <div className="mt-1.5 flex items-center gap-2 text-xl font-medium tracking-tight text-ink" lang="ro">
          {feedback.result !== "correct" ? main : <span className="text-base font-normal text-ink-soft">{question.speakAnswer}</span>}
          {question.speakAnswer && <SpeakButton text={question.speakAnswer} className="text-lg" />}
        </div>
      )}
      {question.explain && <div className="mt-3 text-sm leading-relaxed text-ink-soft">{question.explain}</div>}
    </div>
  );
}
