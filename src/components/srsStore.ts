"use client";

import { useSyncExternalStore } from "react";
import { cardId, review, type Deck } from "@/lib/srs";

// Общая колода карточек в localStorage. Один источник правды для тренажёров,
// страницы повторения и счётчиков в шапке; изменения видны во всех вкладках.

const KEY = "ro:srs";
const EMPTY: Deck = {};
const listeners = new Set<() => void>();
let cache: Deck | null = null;

function read(): Deck {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Deck;
  } catch {
    cache = {};
  }
  return cache;
}

function write(next: Deck) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* переполнение или приватный режим — колода живёт до перезагрузки */
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    cache = null;
    cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function getDeck(): Deck {
  return read();
}

export function useDeck(): Deck {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function recordReview(mode: string, key: string, ok: boolean) {
  const deck = read();
  const id = cardId(mode, key);
  write({ ...deck, [id]: review(deck[id], mode, key, ok, Date.now()) });
}

export function clearDeck() {
  write({});
}

function subscribeMinute(cb: () => void) {
  const t = setInterval(cb, 30_000);
  return () => clearInterval(t);
}

/** Текущее время с точностью до 30 секунд — чтобы счётчики «пора повторить» обновлялись сами. */
export function useNow(): number {
  return useSyncExternalStore(
    subscribeMinute,
    () => Math.floor(Date.now() / 30_000) * 30_000,
    () => 0,
  );
}
