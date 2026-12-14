import { GRAMMAR } from "./grammar";
import { CONDITIONAL, CONJUNCTIV, PREPOZITII, TIMPURI } from "./grammar2";
import { SPEECH } from "./speech";
import type { Category, Lesson } from "./types";
import { WRITING } from "./writing";

export * from "./types";

/** Новые уроки встают сразу после указанного урока, чтобы темы шли по порядку. */
const INSERT_AFTER: Record<string, Lesson[]> = {
  cazuri: [PREPOZITII],
  verbul: [TIMPURI, CONJUNCTIV, CONDITIONAL],
};

const grammar = GRAMMAR.flatMap((l) => [l, ...(INSERT_AFTER[l.slug] ?? [])]);

export const LESSONS: Lesson[] = [...WRITING, ...grammar, ...SPEECH];

export const CATEGORIES: Category[] = ["writing", "grammar", "speech"];

export function getLesson(slug: string): Lesson | undefined {
  return LESSONS.find((l) => l.slug === slug);
}
