import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonBlocks, headingId } from "@/components/lessons/LessonBlocks";
import { Quiz } from "@/components/lessons/Quiz";
import { FlowRibbon } from "@/components/ui/FlowRibbon";
import { Corners, Panel } from "@/components/ui/Panel";
import { btnPrimary } from "@/components/ui/styles";
import { CATEGORY_LABEL, LESSONS, getLesson } from "@/lib/lessons";

export function generateStaticParams() {
  return LESSONS.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata(props: PageProps<"/lessons/[slug]">): Promise<Metadata> {
  const lesson = getLesson((await props.params).slug);
  return { title: lesson ? `${lesson.title} · Уроки · Română` : "Урок · Română", description: lesson?.summary };
}

export default async function LessonPage(props: PageProps<"/lessons/[slug]">) {
  const { slug } = await props.params;
  const lesson = getLesson(slug);
  if (!lesson) notFound();

  const index = LESSONS.indexOf(lesson);
  const prev = LESSONS[index - 1];
  const next = LESSONS[index + 1];
  const toc = lesson.blocks.flatMap((b, i) => (b.type === "h" ? [{ id: headingId(i), text: b.text }] : []));

  return (
    <article>
      <header className="relative mb-10 animate-rise">
        <FlowRibbon
          density={0.3}
          speed={0.7}
          className="pointer-events-none absolute -right-6 -top-16 xl:-right-10 hidden h-64 w-105 opacity-80 [mask-image:radial-gradient(closest-side,black,transparent)] md:block"
        />
        <div className="relative max-w-2xl">
          <Link href="/lessons" className="mono-label text-muted transition hover:text-accent">
            ← Уроки
          </Link>
          <div className="mono-label mt-6 flex items-center gap-3 text-muted">
            <span className="text-accent">
              {String(index + 1).padStart(2, "0")} / {String(LESSONS.length).padStart(2, "0")}
            </span>
            <span className="h-px w-8 bg-line-strong" />
            {CATEGORY_LABEL[lesson.category].title}
          </div>
          <h1 className="mt-3 text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-ink sm:text-5xl">{lesson.title}</h1>
          <div className="mono-label mt-3 text-muted">{lesson.ro}</div>
          <p className="mt-4 text-lg leading-relaxed text-ink-soft">{lesson.summary}</p>
        </div>
      </header>

      <div className="grid gap-10 lg:grid-cols-[220px_1fr]">
        <aside className="hidden lg:block">
          <nav className="sticky top-24 space-y-1 border-l border-line">
            <div className="mono-label mb-3 pl-4 text-muted">Содержание</div>
            {toc.map((t, i) => (
              <a key={t.id} href={`#${t.id}`} className="group -ml-px flex gap-3 border-l border-transparent py-1.5 pl-4 text-sm text-ink-soft transition hover:border-accent hover:text-ink">
                <span className="mono-label pt-0.5 text-[10px] text-muted group-hover:text-accent">{String(i + 1).padStart(2, "0")}</span>
                {t.text}
              </a>
            ))}
            <a href="#quiz" className="group -ml-px flex gap-3 border-l border-transparent py-1.5 pl-4 text-sm text-ink-soft transition hover:border-accent hover:text-ink">
              <span className="mono-label pt-0.5 text-[10px] text-accent">✓</span>
              Мини-тест
            </a>
          </nav>
        </aside>

        <div className="min-w-0 max-w-3xl space-y-12">
          <LessonBlocks blocks={lesson.blocks} />

          <div id="quiz" className="scroll-mt-24">
            <Panel title="Проверьте себя" index={`${lesson.quiz.length} вопр.`}>
              <Quiz questions={lesson.quiz} />
              {lesson.practice && (
                <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-5">
                  {lesson.practice.map((pr) => (
                    <Link key={pr.href} href={pr.href} className={btnPrimary}>
                      {pr.label} →
                    </Link>
                  ))}
                </div>
              )}
            </Panel>
          </div>

          <nav className="grid gap-3 sm:grid-cols-2">
            {prev ? (
              <Link href={`/lessons/${prev.slug}`} className="group relative rounded-[3px] border border-line bg-surface/90 px-5 py-4 transition hover:-translate-y-0.5 hover:border-accent/40">
                <Corners className="border-line-strong transition group-hover:border-accent" />
                <div className="mono-label text-muted">← Назад</div>
                <div className="mt-1 font-medium text-ink">{prev.title}</div>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={`/lessons/${next.slug}`} className="group relative rounded-[3px] border border-line bg-surface/90 px-5 py-4 text-right transition hover:-translate-y-0.5 hover:border-accent/40">
                <Corners className="border-line-strong transition group-hover:border-accent" />
                <div className="mono-label text-muted">Дальше →</div>
                <div className="mt-1 font-medium text-ink">{next.title}</div>
              </Link>
            )}
          </nav>
        </div>
      </div>
    </article>
  );
}
