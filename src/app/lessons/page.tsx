import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Corners } from "@/components/ui/Panel";
import { CATEGORIES, CATEGORY_LABEL, LESSONS } from "@/lib/lessons";

export const metadata: Metadata = { title: "Уроки · Română" };

export default function LessonsPage() {
  return (
    <>
      <PageHeader href="/lessons" />
      <div className="space-y-14">
        {CATEGORIES.map((cat, ci) => (
          <section key={cat}>
            <div className="mb-5 flex items-end justify-between gap-4 border-b border-line pb-3">
              <div>
                <div className="mono-label text-accent">{String.fromCharCode(65 + ci)}</div>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight text-ink">{CATEGORY_LABEL[cat].title}</h2>
              </div>
              <span className="mono-label hidden text-muted sm:block">{CATEGORY_LABEL[cat].desc}</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {LESSONS.filter((l) => l.category === cat).map((l) => {
                const n = LESSONS.indexOf(l) + 1;
                return (
                  <Link
                    key={l.slug}
                    href={`/lessons/${l.slug}`}
                    className="group relative flex flex-col rounded-[3px] border border-line bg-surface/90 p-5 transition duration-300 hover:-translate-y-1 hover:border-accent/40 hover:shadow-[0_24px_50px_-30px_rgb(47_69_255/0.55)]"
                  >
                    <Corners className="border-line-strong transition group-hover:border-accent" />
                    <div className="flex items-center justify-between">
                      <span className="mono-label text-accent">{String(n).padStart(2, "0")}</span>
                      <span className="mono-label text-[10px] text-muted">{l.ro}</span>
                    </div>
                    <div className="mt-4 text-lg font-semibold leading-snug tracking-tight text-ink">{l.title}</div>
                    <p className="mt-1.5 flex-1 text-sm leading-relaxed text-ink-soft">{l.summary}</p>
                    <div className="mt-5 flex items-center justify-between border-t border-line pt-3">
                      <span className="mono-label text-muted">тест · {l.quiz.length} вопр.</span>
                      <span className="text-muted transition group-hover:translate-x-1 group-hover:text-accent">→</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
