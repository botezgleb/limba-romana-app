import { GRAMMAR } from "./grammar";
import { CONDITIONAL, CONJUNCTIV, PREPOZITII, TIMPURI } from "./grammar2";
import { ACCENT, GERUNZIU, NEGATIE, ORDINE, PASIV, RELATIVE } from "./grammar3";
import { SPEECH } from "./speech";
import { SPEECH2 } from "./speech2";
import type { Category, Lesson } from "./types";
import { WRITING } from "./writing";

export * from "./types";

// Новые уроки встраиваются после родственных, чтобы порядок оставался логичным.
const INSERT_AFTER: Record<string, Lesson[]> = {
  "alfabet-si-pronuntie": [ACCENT],
  cazuri: [PREPOZITII],
  pronume: [RELATIVE, ORDINE],
  verbul: [TIMPURI, CONJUNCTIV, CONDITIONAL, NEGATIE, PASIV, GERUNZIU],
};

const expand = (list: Lesson[]) => list.flatMap((l) => [l, ...(INSERT_AFTER[l.slug] ?? [])]);

export const LESSONS: Lesson[] = [...expand(WRITING), ...expand(GRAMMAR), ...SPEECH, ...SPEECH2];

export const CATEGORIES: Category[] = ["writing", "grammar", "speech"];

export function getLesson(slug: string) {
  return LESSONS.find((l) => l.slug === slug);
}
