// Интервальное повторение по системе Лейтнера.
// Каждое задание (глагол + время + лицо, слово + направление…) — отдельная карточка.
// Верный ответ переносит карточку в следующую «коробку» с более длинным интервалом,
// ошибка возвращает её в нулевую коробку: она снова появится через 10 минут и попадёт в «Ошибки».

export type Card = {
  /** режим: verbs, nouns, adjectives, vocab, sentences */
  m: string;
  /** ключ задания внутри режима */
  k: string;
  /** коробка 0…6 */
  box: number;
  /** когда показать снова (мс) */
  due: number;
  ok: number;
  bad: number;
  /** время последнего ответа */
  last: number;
};

export type Deck = Record<string, Card>;

export type Status = "new" | "due" | "mistake" | "known";

const MIN = 60_000;
const DAY = 24 * 60 * MIN;

/** Интервал после попадания в коробку N. */
export const INTERVALS = [10 * MIN, 1 * DAY, 3 * DAY, 7 * DAY, 16 * DAY, 35 * DAY, 90 * DAY];
const MAX_BOX = INTERVALS.length - 1;
/** С этой коробки слово считается выученным. */
export const LEARNED_BOX = 3;

export const cardId = (mode: string, key: string) => `${mode}/${key}`;

export function review(card: Card | undefined, mode: string, key: string, ok: boolean, now: number): Card {
  // Новое задание, решённое с первого раза, скорее всего уже знакомо — сразу во вторую коробку.
  const box = ok ? (card ? Math.min(card.box + 1, MAX_BOX) : 2) : 0;
  return {
    m: mode,
    k: key,
    box,
    due: now + INTERVALS[box],
    ok: (card?.ok ?? 0) + (ok ? 1 : 0),
    bad: (card?.bad ?? 0) + (ok ? 0 : 1),
    last: now,
  };
}

export function statusOf(card: Card | undefined, now: number): Status {
  if (!card) return "new";
  if (isMistake(card)) return "mistake";
  if (card.due <= now) return "due";
  return "known";
}

/** В «ошибках» — пока на последний вопрос дан неверный ответ. */
export const isMistake = (c: Card) => c.box === 0 && c.bad > 0;
export const isDue = (c: Card, now: number) => c.due <= now;

/** Доля заданий из очереди повторения, когда она не пуста. */
const DUE_SHARE = 0.6;

/**
 * Выбор следующего задания для тренажёра: сначала то, что пора повторить,
 * иначе новое или давно не виденное; уже выученное — только если больше нечего.
 */
export function chooseKey(opts: {
  deck: Deck;
  mode: string;
  now: number;
  random: () => string;
  accepts: (key: string) => boolean;
  avoid?: string;
}): string {
  const { deck, mode, now, random, accepts, avoid } = opts;
  const due = Object.values(deck)
    .filter((c) => c.m === mode && c.due <= now && c.k !== avoid && accepts(c.k))
    .sort((a, b) => a.box - b.box || a.due - b.due);
  if (due.length && Math.random() < DUE_SHARE) return due[Math.floor(Math.random() * Math.min(3, due.length))].k;

  let fallback: string | undefined;
  for (let i = 0; i < 16; i++) {
    const k = random();
    if (k === avoid) continue;
    const c = deck[cardId(mode, k)];
    if (!c || c.due <= now) return k;
    fallback ??= k;
  }
  return fallback ?? random();
}

export type DeckSummary = { total: number; due: number; mistakes: number; learned: number; /** пора повторить или в ошибках */ pending: number };

export function summarize(cards: Card[], now: number): DeckSummary {
  let due = 0, mistakes = 0, learned = 0, pending = 0;
  for (const c of cards) {
    if (isDue(c, now)) due++;
    if (isMistake(c)) mistakes++;
    if (isDue(c, now) || isMistake(c)) pending++;
    if (c.box >= LEARNED_BOX) learned++;
  }
  return { total: cards.length, due, mistakes, learned, pending };
}

/** «через 3 дня», «через 5 мин», «сейчас» */
export function formatDue(due: number, now: number): string {
  const d = due - now;
  if (d <= 0) return "сейчас";
  if (d < 60 * MIN) return `через ${Math.ceil(d / MIN)} мин`;
  if (d < DAY) return `через ${Math.round(d / (60 * MIN))} ч`;
  const n = Math.round(d / DAY);
  const [d10, d100] = [n % 10, n % 100];
  const word = d10 === 1 && d100 !== 11 ? "день" : d10 >= 2 && d10 <= 4 && (d100 < 12 || d100 > 14) ? "дня" : "дней";
  return `через ${n} ${word}`;
}
