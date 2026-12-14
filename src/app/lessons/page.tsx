import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { CATEGORIES, CATEGORY_LABEL, LESSONS } from "@/lib/lessons";

export const metadata: Metadata = { title: "Уроки · Română" };

export default function LessonsPage() {
  return (
    <>
      <PageHeader href="/lessons" />
      <div className="space-y-10">
        {CATEGORIES.map((cat) => (
          <section key={cat}>
            <h2 className="text-xl font-semibold text-stone-900">{CATEGORY_LABEL[cat].title}</h2>
            <p className="text-sm text-stone-500">{CATEGORY_LABEL[cat].desc}</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {LESSONS.filter((l) => l.category === cat).map((l) => (
                <Link
                  key={l.slug}
                  href={`/lessons/${l.slug}`}
                  className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-800 hover:shadow-md"
                >
                  <div className="text-xs text-stone-400">{l.ro}</div>
                  <div className="mt-0.5 font-semibold text-stone-900 group-hover:text-blue-800">{l.title}</div>
                  <p className="mt-1 text-sm text-stone-600">{l.summary}</p>
                  <div className="mt-2 text-xs text-stone-400">Мини-тест: {l.quiz.length} вопр.</div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
