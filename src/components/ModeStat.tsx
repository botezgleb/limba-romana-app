"use client";

import type { Stats } from "./hooks";
import { useIsClient } from "./hooks";

/** Короткая сводка прогресса режима на главной: «42 ответа · 86%». */
export function ModeStat({ mode }: { mode: string }) {
  const isClient = useIsClient();
  if (!isClient) return <span className="mono-label text-muted">—</span>;
  let stats: Stats | null = null;
  try {
    const raw = localStorage.getItem(`ro:stats:${mode}`);
    stats = raw ? (JSON.parse(raw) as Stats) : null;
  } catch {
    stats = null;
  }
  if (!stats || stats.total === 0) return <span className="mono-label text-muted">не начато</span>;
  const pct = Math.round((stats.correct / stats.total) * 100);
  return (
    <span className="mono-label text-ink-soft">
      {stats.total} отв. · <span className={pct >= 80 ? "text-good" : pct >= 50 ? "text-warn" : "text-bad"}>{pct}%</span>
    </span>
  );
}
