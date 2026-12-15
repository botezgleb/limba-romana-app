"use client";

import { summarize } from "@/lib/srs";
import { useIsClient } from "./hooks";
import { useDeck, useNow } from "./srsStore";

/** Сколько карточек пора повторить и сколько в ошибках — для главной и шапки. */
export function useReviewSummary() {
  const deck = useDeck();
  const now = useNow();
  return summarize(Object.values(deck), now);
}

export function ReviewStat() {
  const isClient = useIsClient();
  const s = useReviewSummary();
  if (!isClient) return <span className="mono-label text-muted">—</span>;
  if (!s.total) return <span className="mono-label text-muted">пока пусто</span>;
  return (
    <span className="mono-label text-ink-soft">
      <span className={s.due ? "text-accent" : ""}>{s.due} к повтору</span> · <span className={s.mistakes ? "text-bad" : ""}>{s.mistakes} ошиб.</span>
    </span>
  );
}

/** Кружок с числом в навигации. */
export function ReviewBadge() {
  const s = useReviewSummary();
  if (!s.pending) return null;
  return (
    <span
      title={`${s.due} пора повторить, ${s.mistakes} в ошибках`}
      className={`ml-1.5 inline-grid min-w-4 place-items-center rounded-full px-1 text-[9px] leading-4 tracking-normal text-paper ${s.mistakes ? "bg-bad" : "bg-accent"}`}
    >
      {s.pending > 99 ? "99+" : s.pending}
    </span>
  );
}
