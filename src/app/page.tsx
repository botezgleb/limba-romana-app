import Link from "next/link";
import { ModeStat } from "@/components/ModeStat";
import { ReviewStat } from "@/components/ReviewStat";
import { FlowRibbon } from "@/components/ui/FlowRibbon";
import { Corners, Panel } from "@/components/ui/Panel";
import { btnGhost, btnPrimary } from "@/components/ui/styles";
import { ENTRIES } from "@/lib/dictionary";
import { LESSONS } from "@/lib/lessons";
import { MODES } from "@/lib/modes";
import { SENTENCES } from "@/lib/sentences";
import { VERBS } from "@/lib/verbs";

const METRICS = [
  { value: ENTRIES.length, label: "слов в словаре" },
  { value: VERBS.length, label: "глаголов" },
  { value: SENTENCES.length, label: "предложений" },
  { value: LESSONS.length, label: "уроков" },
];

/** Слова, парящие вокруг ленты. */
const FLOATING = [
  { word: "mulțumesc", ru: "спасибо", pos: "left-[6%] top-[14%]", delay: "0s" },
  { word: "a fi", ru: "быть", pos: "right-[8%] top-[10%]", delay: "-2s" },
  { word: "frumoasă", ru: "красивая", pos: "right-[4%] bottom-[22%]", delay: "-4s" },
  { word: "mi-e dor", ru: "скучаю", pos: "left-[10%] bottom-[16%]", delay: "-1s" },
];

const TIPS = [
  "Кнопки `ă â î ș ț` под полем ввода вставляют буквы с диакритикой.",
  "Без «строгой проверки» ответ без диакритики засчитывается с предупреждением.",
  "Глагольные формы можно писать с местоимением или без: «am mers» = «eu am mers».",
];

/** Русское склонение по числу: 1 урок, 2 урока, 5 уроков. */
function ruPlural(n: number, one: string, few: string, many: string) {
  const d = n % 10, h = n % 100;
  if (d === 1 && h !== 11) return one;
  if (d >= 2 && d <= 4 && (h < 12 || h > 14)) return few;
  return many;
}

export default function Home() {
  return (
    <div className="space-y-16 sm:space-y-20">
      {/* Hero */}
      <section className="grid items-center gap-10 lg:grid-cols-[1fr_1.05fr]">
        <div className="animate-rise">
          <div className="mono-label flex items-center gap-3 text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            Тренажёр румынского
            <span className="h-px w-8 bg-line-strong" />
            RO ⇄ RU
          </div>
          <h1 className="mt-6 text-5xl font-semibold leading-[0.95] tracking-[-0.045em] text-ink sm:text-7xl">
            Limba{" "}
            <span className="bg-linear-to-r from-accent via-[#4a5bff] to-teal bg-clip-text text-transparent">română</span>,
            <br />
            каждый день.
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-soft">
            Уроки, спряжения, падежи, словарь и перевод предложений. Ответы проверяются сразу, прогресс остаётся в браузере.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/lessons" className={btnPrimary}>
              Начать с урока →
            </Link>
            <Link href="/verbs" className={btnGhost}>
              Тренировать глаголы
            </Link>
          </div>

          <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-line pt-6 sm:grid-cols-4">
            {METRICS.map((m) => (
              <div key={m.label}>
                <dt className="sr-only">{m.label}</dt>
                <dd className="text-3xl font-light tabular-nums tracking-tight text-ink">{m.value}</dd>
                <div className="mono-label mt-1 text-[10px] text-muted">{m.label}</div>
              </div>
            ))}
          </dl>
        </div>

        <Panel
          title="Визуализация"
          index="00"
          right={<span className="mono-label text-teal">live</span>}
          bodyClassName="relative"
          className="animate-rise [animation-delay:120ms]"
        >
          <FlowRibbon hud className="h-95 sm:h-115" />
          {FLOATING.map((f) => (
            <div
              key={f.word}
              style={{ animationDelay: f.delay }}
              className={`pointer-events-none absolute hidden animate-float rounded-[3px] border border-line bg-surface/85 px-3 py-2 shadow-[0_12px_30px_-18px_rgb(17_19_23/0.45)] backdrop-blur sm:block ${f.pos}`}
            >
              <div className="text-sm font-medium text-ink">{f.word}</div>
              <div className="mono-label text-[9px] text-muted">{f.ru}</div>
            </div>
          ))}
        </Panel>
      </section>

      {/* Modes */}
      <section>
        <div className="mb-5 flex items-end justify-between">
          <h2 className="text-2xl font-semibold tracking-tight">Режимы</h2>
          <span className="mono-label text-muted">{String(MODES.length).padStart(2, "0")} разделов</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MODES.map((m, i) => (
            <Link
              key={m.href}
              href={m.href}
              style={{ animationDelay: `${i * 50}ms` }}
              className={`group relative flex animate-rise flex-col rounded-[3px] border border-line bg-surface/90 p-5 transition duration-300 hover:-translate-y-1 hover:border-accent/40 hover:shadow-[0_24px_50px_-30px_rgb(47_69_255/0.55)] ${
                i === 0 ? "lg:col-span-2" : ""
              }`}
            >
              <Corners className="border-line-strong transition group-hover:border-accent" />
              <div className="flex items-start justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-[3px] border border-line bg-paper font-mono text-xs font-medium text-accent transition group-hover:border-accent group-hover:bg-accent group-hover:text-white">
                  {m.code}
                </span>
                <span className="mono-label text-muted">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <div className="mt-5 flex items-baseline gap-2">
                <span className="text-xl font-semibold tracking-tight text-ink">{m.title}</span>
                <span className="mono-label text-[10px] text-muted">{m.ro}</span>
              </div>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-ink-soft">{m.desc}</p>
              <div className="mt-5 flex items-center justify-between border-t border-line pt-3">
                {m.stat ? (
                  <ModeStat mode={m.stat} />
                ) : m.href === "/review" ? (
                  <ReviewStat />
                ) : (
                  <span className="mono-label text-muted">{m.href === "/lessons" ? `${LESSONS.length} ${ruPlural(LESSONS.length, "урок", "урока", "уроков")}` : `${ENTRIES.length} ${ruPlural(ENTRIES.length, "слово", "слова", "слов")}`}</span>
                )}
                <span className="text-muted transition group-hover:translate-x-1 group-hover:text-accent">→</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Tips */}
      <Panel title="Подсказки" index="03">
        <ol className="grid gap-5 sm:grid-cols-3">
          {TIPS.map((t, i) => (
            <li key={i} className="flex gap-3 text-sm leading-relaxed text-ink-soft">
              <span className="mono-label pt-0.5 text-accent">{String(i + 1).padStart(2, "0")}</span>
              <span>
                {t.split(/(`[^`]+`)/).map((part, j) =>
                  part.startsWith("`") ? (
                    <span key={j} className="font-mono text-ink">
                      {part.slice(1, -1)}
                    </span>
                  ) : (
                    part
                  ),
                )}
              </span>
            </li>
          ))}
        </ol>
      </Panel>
    </div>
  );
}
