"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { INTERVALS, LEARNED_BOX, cardId, formatDue, isDue, isMistake, statusOf, summarize, type Card } from "@/lib/srs";
import { Drill, type Item } from "./Drill";
import { BUILDERS, MODE_LABEL, type Mode } from "./practice/tasks";
import { clearDeck, getDeck, useDeck, useNow } from "./srsStore";
import { Panel } from "./ui/Panel";
import { btnGhost, btnPrimary, pill } from "./ui/styles";

type Tab = "due" | "mistakes";

const MODES = Object.keys(MODE_LABEL) as Mode[];
const isKnownMode = (m: string): m is Mode => m in BUILDERS;

const PRACTICE_HREF: Record<Mode, string> = {
  verbs: "/verbs",
  nouns: "/nouns",
  adjectives: "/adjectives",
  vocab: "/vocab",
  sentences: "/sentences",
};

function Metric({ value, label, tone = "text-ink" }: { value: ReactNode; label: string; tone?: string }) {
  return (
    <div>
      <div className={`text-4xl font-light tabular-nums tracking-tight ${tone}`}>{value}</div>
      <div className="mono-label mt-1 text-[10px] text-muted">{label}</div>
    </div>
  );
}

export function ReviewView() {
  const deck = useDeck();
  const now = useNow();
  // Если повторять нечего, но есть ошибки — сразу открываем их.
  const [tab, setTab] = useState<Tab>(() => {
    const t = Date.now();
    const all = Object.values(getDeck());
    return !all.some((c) => isDue(c, t)) && all.some(isMistake) ? "mistakes" : "due";
  });
  const [session, setSession] = useState(0);

  const cards = Object.values(deck).filter((c) => isKnownMode(c.m));
  const sum = summarize(cards, now);
  const boxes = INTERVALS.map((_, b) => cards.filter((c) => c.box === b).length);
  const maxBox = Math.max(1, ...boxes);

  return (
    <div className="space-y-6">
      <Panel
        title="Сводка"
        index="01"
        right={
          cards.length > 0 && (
            <button
              onClick={() => confirm("Сбросить всю историю повторения? Статистика режимов останется.") && clearDeck()}
              className="mono-label text-muted transition hover:text-bad"
            >
              сброс
            </button>
          )
        }
      >
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
          <Metric value={sum.due} label="пора повторить" tone={sum.due ? "text-accent" : "text-ink"} />
          <Metric value={sum.mistakes} label="в ошибках" tone={sum.mistakes ? "text-bad" : "text-ink"} />
          <Metric value={sum.learned} label="выучено" tone={sum.learned ? "text-good" : "text-ink"} />
          <Metric value={sum.total} label="всего карточек" />
        </div>

        {cards.length > 0 && (
          <div className="mt-8 grid gap-8 border-t border-line pt-6 lg:grid-cols-[1fr_1.2fr]">
            <div>
              <div className="mono-label mb-3 text-[10px] text-muted">Коробки · интервал</div>
              <div className="flex h-28 items-end gap-2">
                {boxes.map((n, b) => (
                  <div key={b} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="mono-label text-[10px] text-ink-soft">{n}</span>
                    <div
                      className={`w-full rounded-t-[2px] ${b === 0 ? "bg-bad/70" : b >= LEARNED_BOX ? "bg-good/70" : "bg-accent/60"}`}
                      style={{ height: `${Math.max(3, (n / maxBox) * 72)}px` }}
                    />
                    <span className="mono-label text-[9px] text-muted">{["10м", "1д", "3д", "7д", "16д", "35д", "90д"][b]}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="mono-label mb-3 text-[10px] text-muted">По режимам</div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="mono-label text-left text-[10px] text-muted">
                    <th className="pb-2 font-normal">Режим</th>
                    <th className="pb-2 text-right font-normal">повтор</th>
                    <th className="pb-2 text-right font-normal">ошибки</th>
                    <th className="pb-2 text-right font-normal">выучено</th>
                    <th className="pb-2 text-right font-normal">всего</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {MODES.map((m) => {
                    const s = summarize(
                      cards.filter((c) => c.m === m),
                      now,
                    );
                    if (!s.total) return null;
                    return (
                      <tr key={m} className="tabular-nums">
                        <td className="py-2">
                          <Link href={PRACTICE_HREF[m]} className="text-ink transition hover:text-accent">
                            {MODE_LABEL[m]}
                          </Link>
                        </td>
                        <td className={`py-2 text-right ${s.due ? "text-accent" : "text-muted"}`}>{s.due}</td>
                        <td className={`py-2 text-right ${s.mistakes ? "text-bad" : "text-muted"}`}>{s.mistakes}</td>
                        <td className={`py-2 text-right ${s.learned ? "text-good" : "text-muted"}`}>{s.learned}</td>
                        <td className="py-2 text-right text-ink-soft">{s.total}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Panel>

      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => setTab("due")} className={pill(tab === "due")}>
          К повторению · {sum.due}
        </button>
        <button onClick={() => setTab("mistakes")} className={pill(tab === "mistakes")}>
          Ошибки · {sum.mistakes}
        </button>
        <span className="ml-2 text-sm text-muted">
          {tab === "due" ? "Всё, что пора повторить, из всех режимов вперемешку." : "Только задания, на которые последний ответ был неверным."}
        </span>
      </div>

      <ReviewSession key={`${tab}|${session}`} tab={tab} cards={cards} now={now} onRestart={() => setSession((s) => s + 1)} />

      <MistakesList cards={cards.filter(isMistake)} />
    </div>
  );
}

/** Очередь сессии фиксируется при старте; неверный ответ возвращает задание через пару вопросов. */
function ReviewSession({ tab, cards, now, onRestart }: { tab: Tab; cards: Card[]; now: number; onRestart: () => void }) {
  const [queue, setQueue] = useState<string[]>(() => {
    const t = Date.now();
    return Object.values(getDeck())
      .filter((c) => isKnownMode(c.m) && (tab === "due" ? isDue(c, t) : isMistake(c)))
      .sort((a, b) => a.box - b.box || a.due - b.due)
      .map((c) => cardId(c.m, c.k));
  });
  const [total] = useState(queue.length);

  function next(avoidKey?: string): Item | null {
    const deck = getDeck();
    const t = Date.now();
    const order = queue.length > 1 && deck[queue[0]]?.k === avoidKey ? [queue[1], queue[0], ...queue.slice(2)] : queue;
    for (const id of order) {
      const c = deck[id];
      if (!c || !isKnownMode(c.m)) continue;
      const question = BUILDERS[c.m](c.k);
      if (question) return { mode: c.m, question, status: statusOf(c, t) };
    }
    return null;
  }

  function onResult(item: Item, ok: boolean) {
    const id = cardId(item.mode, item.question.key);
    setQueue((q) => {
      const rest = q.filter((x) => x !== id);
      if (ok) return rest;
      const pos = Math.min(3, rest.length);
      return [...rest.slice(0, pos), id, ...rest.slice(pos)];
    });
  }

  const nextDue = cards.filter((c) => c.due > now).sort((a, b) => a.due - b.due)[0];
  const done = total > 0;

  const empty = (
    <div className="animate-rise">
      <div className="mono-label text-good">{done ? "✓ Сессия завершена" : "✓ Пусто"}</div>
      <div className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-ink">
        {done ? "Всё повторено!" : tab === "due" ? "Сейчас повторять нечего" : "Ошибок нет"}
      </div>
      <p className="mt-2 max-w-xl text-ink-soft">
        {cards.length === 0
          ? "Карточки появятся, когда вы начнёте отвечать в тренажёрах: каждое задание запоминается, и ошибки вернутся сюда."
          : nextDue
            ? `Следующее повторение ${formatDue(nextDue.due, now)}. А пока можно потренировать новые слова.`
            : "Можно потренировать новые слова."}
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        {done && (
          <button onClick={onRestart} className={btnPrimary}>
            Проверить ещё раз
          </button>
        )}
        <Link href="/vocab" className={done ? btnGhost : btnPrimary}>
          Учить слова →
        </Link>
        <Link href="/verbs" className={btnGhost}>
          Глаголы
        </Link>
      </div>
    </div>
  );

  return (
    <div className="space-y-3">
      {total > 0 && queue.length > 0 && (
        <div className="flex items-center gap-4">
          <span className="mono-label text-[10px] text-muted">
            осталось {queue.length} из {total}
          </span>
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-line">
            <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${((total - queue.length) / total) * 100}%` }} />
          </div>
        </div>
      )}
      <Drill statsMode="review" next={next} onResult={onResult} empty={empty} peekable />
    </div>
  );
}

function MistakesList({ cards }: { cards: Card[] }) {
  const [all, setAll] = useState(false);
  const [reveal, setReveal] = useState(false);
  if (!cards.length) return null;
  const sorted = [...cards].sort((a, b) => b.bad - a.bad || b.last - a.last);
  const shown = all ? sorted : sorted.slice(0, 20);
  return (
    <Panel
      title="Список ошибок"
      index={String(cards.length).padStart(2, "0")}
      right={
        <button onClick={() => setReveal((r) => !r)} className="mono-label text-accent transition hover:text-ink">
          {reveal ? "скрыть ответы" : "показать ответы"}
        </button>
      }
      bodyClassName="p-0"
    >
      <ul className="divide-y divide-line">
        {shown.map((c) => {
          const q = isKnownMode(c.m) ? BUILDERS[c.m](c.k) : null;
          if (!q) return null;
          const answer = q.choices?.find((ch) => ch.value === q.answers[0])?.label ?? q.answers[0];
          return (
            <li key={cardId(c.m, c.k)} className="grid gap-1 px-5 py-3 sm:grid-cols-[9rem_1fr_1fr_auto] sm:items-center sm:gap-4 sm:px-6">
              <span className="mono-label text-[10px] text-muted">{MODE_LABEL[c.m as Mode]}</span>
              <span className="text-ink [&_*]:text-base">
                {q.prompt}
                {q.hint && <span className="ml-2 text-sm text-muted">{q.hint}</span>}
              </span>
              <span
                className={`font-medium text-good transition ${reveal ? "" : "select-none blur-[6px]"}`}
                aria-hidden={!reveal}
                lang="ro"
              >
                {answer}
              </span>
              <span className="mono-label text-[10px] text-bad">✕ {c.bad}</span>
            </li>
          );
        })}
      </ul>
      {sorted.length > shown.length && (
        <button onClick={() => setAll(true)} className="mono-label w-full border-t border-line py-3 text-muted transition hover:text-accent">
          показать все · {sorted.length}
        </button>
      )}
    </Panel>
  );
}
