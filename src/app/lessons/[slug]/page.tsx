import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonBlocks, headingId } from "@/components/lessons/LessonBlocks";
import { Quiz } from "@/components/lessons/Quiz";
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
    <article className="space-y-8">
      <header>
        <Link href="/lessons" className="text-sm text-blue-800 hover:underline">
          ← Все уроки
        </Link>
        <div className="mt-3 text-sm font-medium text-stone-500">
          {CATEGORY_LABEL[lesson.category].title} · {lesson.ro}
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">{lesson.title}</h1>
        <p className="mt-1 text-stone-600">{lesson.summary}</p>
        {toc.length > 2 && (
          <nav className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {toc.map((t) => (
              <a key={t.id} href={`#${t.id}`} className="text-stone-500 hover:text-blue-800">
                {t.text}
              </a>
            ))}
          </nav>
        )}
      </header>

      <LessonBlocks blocks={lesson.blocks} />

      <section className="space-y-4 border-t border-stone-200 pt-6">
        <h2 className="text-xl font-semibold text-stone-900">Проверьте себя</h2>
        <Quiz questions={lesson.quiz} />
        {lesson.practice && (
          <div className="flex flex-wrap gap-2">
            {lesson.practice.map((pr) => (
              <Link key={pr.href} href={pr.href} className="rounded-xl bg-blue-800 px-4 py-2 text-sm font-medium text-white hover:bg-blue-900">
                {pr.label} →
              </Link>
            ))}
          </div>
        )}
      </section>

      <nav className="flex gap-3 border-t border-stone-200 pt-6 text-sm">
        {prev && (
          <Link href={`/lessons/${prev.slug}`} className="rounded-xl border border-stone-200 bg-white px-4 py-3 hover:border-blue-800">
            <div className="text-stone-400">← Предыдущий</div>
            <div className="font-medium">{prev.title}</div>
          </Link>
        )}
        {next && (
          <Link href={`/lessons/${next.slug}`} className="ml-auto rounded-xl border border-stone-200 bg-white px-4 py-3 text-right hover:border-blue-800">
            <div className="text-stone-400">Следующий →</div>
            <div className="font-medium">{next.title}</div>
          </Link>
        )}
      </nav>
    </article>
  );
}
