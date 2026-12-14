import Link from "next/link";
import { MODES } from "@/lib/modes";

export default function Home() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold tracking-tight">Bună! 👋</h1>
        <p className="mt-2 max-w-2xl text-lg text-stone-600">
          Тренажёр румынского языка. Выберите режим — ответы проверяются сразу, прогресс сохраняется в браузере.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {MODES.map((m) => (
          <Link
            key={m.href}
            href={m.href}
            className={`group rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-800 hover:shadow-md ${m.href === "/lessons" ? "sm:col-span-2" : ""}`}
          >
            <div className="text-3xl">{m.emoji}</div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-xl font-semibold group-hover:text-blue-800">{m.title}</span>
              <span className="text-sm text-stone-400">{m.ro}</span>
            </div>
            <p className="mt-1 text-stone-600">{m.desc}</p>
          </Link>
        ))}
      </div>
      <div className="rounded-2xl border border-dashed border-stone-300 p-5 text-sm text-stone-600">
        <b>Подсказки.</b> Кнопки <span className="font-mono">ă â î ș ț</span> под полем вставляют буквы с диакритикой. По
        умолчанию ответ без диакритики засчитывается с предупреждением — включите «строгую проверку», чтобы этого не было.
        Глагольные формы можно писать с местоимением или без: «am mers» и «eu am mers» — оба верны.
      </div>
    </div>
  );
}
