"use client";

import type { ReactNode } from "react";
import type { Stats } from "./hooks";
import { Panel } from "./ui/Panel";

const SLOTS = 24;

function Metric({ value, label, tone = "text-ink" }: { value: ReactNode; label: string; tone?: string }) {
  return (
    <div>
      <div className={`text-3xl font-light tabular-nums tracking-tight ${tone}`}>{value}</div>
      <div className="mono-label mt-1 text-[10px] text-muted">{label}</div>
    </div>
  );
}

/** Панель статистики: крупные цифры + точки последних ответов. */
export function StatsBar({ stats, onReset, right }: { stats: Stats; onReset: () => void; right?: ReactNode }) {
  const pct = stats.total ? Math.round((stats.correct / stats.total) * 100) : null;
  const history = stats.history ?? [];
  const slots = Array.from({ length: SLOTS }, (_, i) => history[i - (SLOTS - history.length)]);

  return (
    <Panel
      title="Прогресс"
      index="02"
      right={
        stats.total > 0 && (
          <button onClick={onReset} className="mono-label text-muted transition hover:text-bad">
            сброс
          </button>
        )
      }
    >
      <div className="grid grid-cols-2 gap-6 sm:grid-cols-[repeat(4,auto)_1fr] sm:items-end">
        <Metric value={stats.correct} label={`верно / ${stats.total}`} />
        <Metric value={pct === null ? "—" : `${pct}%`} label="точность" tone={pct === null ? "text-muted" : pct >= 80 ? "text-good" : pct >= 50 ? "text-ink" : "text-bad"} />
        <Metric value={stats.streak} label="серия" tone={stats.streak >= 5 ? "text-accent" : "text-ink"} />
        <Metric value={stats.best} label="рекорд" />
        <div className="col-span-2 sm:col-span-1 sm:justify-self-end">
          <div className="flex gap-1.5" aria-label="Последние ответы">
            {slots.map((v, i) => (
              <span
                key={i}
                className={`h-2 w-2 rounded-full transition-colors ${
                  v === undefined ? "bg-line" : v ? "bg-good" : "bg-bad"
                }`}
              />
            ))}
          </div>
          <div className="mono-label mt-2 text-[10px] text-muted">последние {SLOTS}</div>
        </div>
      </div>
      {right && <div className="mt-5 border-t border-line pt-4">{right}</div>}
    </Panel>
  );
}
