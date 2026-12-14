// Нормализация и сравнение ответов.

const DIACRITICS: Record<string, string> = {
  ă: "a",
  â: "a",
  î: "i",
  ș: "s",
  ş: "s",
  ț: "t",
  ţ: "t",
  ё: "е",
};

/** Приводит седильные ş/ţ к правильным ș/ț с запятой снизу, ё → е. */
function canonical(s: string): string {
  return s.replace(/ş/g, "ș").replace(/ţ/g, "ț").replace(/Ş/g, "Ș").replace(/Ţ/g, "Ț").replace(/ё/g, "е").replace(/Ё/g, "Е");
}

export function stripDiacritics(s: string): string {
  return s.replace(/[ăâîșşțţё]/g, (c) => DIACRITICS[c] ?? c);
}

/** Нижний регистр, без пунктуации, схлопнутые пробелы. Дефис внутри слова (mi-e, i-am) сохраняется. */
export function normalize(s: string, keepDiacritics = true): string {
  let out = canonical(s.toLowerCase())
    .replace(/[’`´]/g, "'")
    .replace(/[.,!?;:"«»„“”()…—–]/g, " ")
    .replace(/\s+-\s+/g, " ")
    .replace(/\s*-\s*/g, "-")
    .replace(/\s+/g, " ")
    .trim();
  if (!keepDiacritics) out = stripDiacritics(out);
  return out;
}

export type CheckResult = "correct" | "diacritics" | "wrong";

/**
 * correct — совпало точно;
 * diacritics — совпало только без учёта диакритики;
 * wrong — не совпало.
 */
export function checkAnswer(input: string, answers: string[]): { result: CheckResult; match: string } {
  const exact = normalize(input);
  for (const a of answers) if (normalize(a) === exact) return { result: "correct", match: a };
  const loose = normalize(input, false);
  for (const a of answers) if (normalize(a, false) === loose) return { result: "diacritics", match: a };
  return { result: "wrong", match: closest(input, answers) };
}

export function levenshtein(a: string, b: string): number {
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp;
    }
  }
  return prev[b.length];
}

export function closest(input: string, answers: string[]): string {
  const n = normalize(input);
  let best = answers[0];
  let bestD = Infinity;
  for (const a of answers) {
    const d = levenshtein(n, normalize(a));
    if (d < bestD) {
      bestD = d;
      best = a;
    }
  }
  return best;
}

export type DiffToken = { text: string; kind: "same" | "extra" | "missing" | "close" };

/** Пословный дифф (LCS) между ответом пользователя и эталоном. */
export function wordDiff(input: string, answer: string): DiffToken[] {
  const a = normalize(input).split(" ").filter(Boolean);
  const b = answer.split(/\s+/).filter(Boolean);
  const bn = b.map((w) => normalize(w));
  const dp: number[][] = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      dp[i][j] = a[i] === bn[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);

  const out: DiffToken[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === bn[j]) {
      out.push({ text: b[j], kind: "same" });
      i++;
      j++;
    } else if (i < a.length && j < b.length && stripDiacritics(a[i]) === stripDiacritics(bn[j])) {
      out.push({ text: b[j], kind: "close" });
      i++;
      j++;
    } else if (j < b.length && (i >= a.length || dp[i][j + 1] >= dp[i + 1][j])) {
      out.push({ text: b[j], kind: "missing" });
      j++;
    } else {
      out.push({ text: a[i], kind: "extra" });
      i++;
    }
  }
  return out;
}

export function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
