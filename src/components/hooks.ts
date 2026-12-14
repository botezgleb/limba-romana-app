"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

const noop = () => () => {};

/** true только на клиенте после гидрации. */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}

/** Состояние, сохраняемое в localStorage. Использовать только внутри <ClientOnly>. */
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? initial : (JSON.parse(raw) as T);
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* приватный режим и т.п. */
    }
  }, [key, value]);
  return [value, setValue] as const;
}

export type Stats = { correct: number; total: number; streak: number; best: number; /** последние ответы: 1 — верно, 0 — нет */ history?: number[] };

const HISTORY = 24;

export function useStats(mode: string) {
  const [stats, setStats] = useLocalStorage<Stats>(`ro:stats:${mode}`, { correct: 0, total: 0, streak: 0, best: 0 });
  const record = useCallback(
    (ok: boolean) =>
      setStats((s) => {
        const streak = ok ? s.streak + 1 : 0;
        const history = [...(s.history ?? []), ok ? 1 : 0].slice(-HISTORY);
        return { correct: s.correct + (ok ? 1 : 0), total: s.total + 1, streak, best: Math.max(s.best, streak), history };
      }),
    [setStats],
  );
  const reset = useCallback(() => setStats({ correct: 0, total: 0, streak: 0, best: 0, history: [] }), [setStats]);
  return { stats, record, reset };
}
