"use client";

import type { Stats } from "./hooks";

export function StatsBar({ stats, onReset }: { stats: Stats; onReset: () => void }) {
  const pct = stats.total ? Math.round((stats.correct / stats.total) * 100) : 0;
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-stone-600">
      <span>
        Верно: <b className="text-stone-900">{stats.correct}</b> / {stats.total}
        {stats.total > 0 && <span className="ml-1 text-stone-500">({pct}%)</span>}
      </span>
      <span>
        Серия: <b className="text-stone-900">{stats.streak}</b>
      </span>
      <span>
        Рекорд: <b className="text-stone-900">{stats.best}</b>
      </span>
      {stats.total > 0 && (
        <button onClick={onReset} className="ml-auto text-stone-400 underline-offset-2 hover:text-stone-700 hover:underline">
          сбросить
        </button>
      )}
    </div>
  );
}
