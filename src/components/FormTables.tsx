import type { Adjective } from "@/lib/adjectives";
import { GENDER_LABEL, type Noun } from "@/lib/nouns";
import { PERSONS, TENSES, conjugate, type TenseId, type Verb } from "@/lib/verbs";

/** Спряжение в одном времени (после ответа в упражнении). */
export function ConjTable({ verb, tense, highlight }: { verb: Verb; tense: TenseId; highlight?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-0.5 sm:grid-cols-3">
      {PERSONS.map((p, i) => (
        <div key={i} className={i === highlight ? "font-semibold" : ""}>
          <span className="opacity-60">{p.ro.join("/")}</span> {conjugate(verb, tense, i)}
        </div>
      ))}
    </div>
  );
}

/** Все времена глагола (словарь). */
export function VerbFullTable({ verb }: { verb: Verb }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-sm">
        <thead>
          <tr className="text-left text-stone-500">
            <th className="py-1 pr-3 font-normal" />
            {TENSES.map((t) => (
              <th key={t.id} className="py-1 pr-3 font-medium" title={t.ru}>
                {t.ro}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {PERSONS.map((p, i) => (
            <tr key={i} className="border-t border-stone-100">
              <td className="py-1 pr-3 text-stone-500">{p.ro.join("/")}</td>
              {TENSES.map((t) => (
                <td key={t.id} className="py-1 pr-3">
                  {conjugate(verb, t.id, i)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-2 text-sm text-stone-500">
        Причастие: <span className="text-stone-800">{verb.participle}</span>
      </div>
    </div>
  );
}

export function NounTable({ noun }: { noun: Noun }) {
  return (
    <div className="grid max-w-md grid-cols-[auto_1fr_1fr] gap-x-4 gap-y-0.5">
      <span />
      <span className="opacity-60">ед.ч.</span>
      <span className="opacity-60">мн.ч.</span>
      <span className="opacity-60">без артикля</span>
      <span>{noun.sg}</span>
      <span>{noun.pl}</span>
      <span className="opacity-60">с артиклем</span>
      <span>{noun.sgDef}</span>
      <span>{noun.plDef}</span>
      <span className="opacity-60">род.-дат.</span>
      <span>{noun.gdSg}</span>
      <span>{noun.pl}lor</span>
      <span className="col-span-3 mt-1 opacity-75">Род: {GENDER_LABEL[noun.g]}</span>
    </div>
  );
}

export function AdjTable({ adj }: { adj: Adjective }) {
  return (
    <div className="grid max-w-sm grid-cols-[auto_1fr_1fr] gap-x-4 gap-y-0.5">
      <span />
      <span className="opacity-60">ед.ч.</span>
      <span className="opacity-60">мн.ч.</span>
      <span className="opacity-60">м. род</span>
      <span>{adj.ms}</span>
      <span>{adj.mp}</span>
      <span className="opacity-60">ж. род</span>
      <span>{adj.fs}</span>
      <span>{adj.fp}</span>
      <span className="col-span-3 mt-1 text-sm opacity-75">Ср. род: в ед.ч. как мужской, во мн.ч. как женский</span>
    </div>
  );
}
