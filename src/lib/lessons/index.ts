import { GRAMMAR } from "./grammar";
import { SPEECH } from "./speech";
import type { Category, Lesson } from "./types";
import { WRITING } from "./writing";

export * from "./types";

export const LESSONS: Lesson[] = [...WRITING, ...GRAMMAR, ...SPEECH];

export const CATEGORIES: Category[] = ["writing", "grammar", "speech"];

export function getLesson(slug: string): Lesson | undefined {
  return LESSONS.find((l) => l.slug === slug);
}
