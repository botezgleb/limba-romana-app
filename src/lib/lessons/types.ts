// Уроки описываются данными: последовательность блоков + мини-тест.
// В строках можно использовать **жирный** и `румынский текст` (подсвечивается).

export type Block =
  | { type: "h"; text: string }
  | { type: "p"; text: string }
  | { type: "list"; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "examples"; items: [ro: string, ru: string][] }
  | { type: "tip"; text: string }
  | { type: "warn"; text: string };

export type QuizQuestion = { q: string; options: string[]; answer: number; explain?: string };

export type Category = "writing" | "grammar" | "speech";

export const CATEGORY_LABEL: Record<Category, { title: string; desc: string }> = {
  writing: { title: "Письмо и произношение", desc: "Как читать и как правильно писать" },
  grammar: { title: "Грамматика", desc: "Как устроены слова и предложения" },
  speech: { title: "Живая речь", desc: "Как говорить естественно и не ошибаться" },
};

export type Lesson = {
  slug: string;
  title: string;
  ro: string;
  category: Category;
  summary: string;
  blocks: Block[];
  quiz: QuizQuestion[];
  practice?: { href: string; label: string }[];
};

// Короткие конструкторы, чтобы контент читался как текст.
export const h = (text: string): Block => ({ type: "h", text });
export const p = (text: string): Block => ({ type: "p", text });
export const list = (...items: string[]): Block => ({ type: "list", items });
export const table = (head: string[], rows: string[][]): Block => ({ type: "table", head, rows });
export const ex = (...items: [string, string][]): Block => ({ type: "examples", items });
export const tip = (text: string): Block => ({ type: "tip", text });
export const warn = (text: string): Block => ({ type: "warn", text });
export const q = (question: string, options: string[], answer: number, explain?: string): QuizQuestion => ({
  q: question,
  options,
  answer,
  explain,
});
