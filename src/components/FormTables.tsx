import type { Adjective } from "@/lib/adjectives";
import { GENDER_LABEL, type Noun } from "@/lib/nouns";
import { PERSONS, TENSES, conjugate, type TenseId, type Verb } from "@/lib/verbs";
import { Spoken } from "./Speak";

/** Спряжение в одном времени (после ответа в упражнении). */
export function ConjTable({ verb, tense, highlight }: { verb: Verb; tense: TenseId; highlight?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-0.5 sm:grid-cols-3">
      {PERSONS.map((p, i) => (
        <div key={i} className={i === highlight ? "font-semibold" : ""}>
          <span className="opacity-60">{p.ro.join("/")}</span> <Spoken text={`${p.ro[0]} ${conjugate(verb, tense, i)}`}>{conjugate(verb, tense, i)}</Spoken>
        </div>
      ))}
    </div>
  );
}

/** Все времена глагола (словарь). */
export function VerbFullTable({ verb }: { verb: Verb }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-160 text-sm">
        <thead>
          <tr className="text-left text-muted">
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
            <tr key={i} className="border-t border-line">
              <td className="py-1 pr-3 text-muted">{p.ro.join("/")}</td>
              {TENSES.map((t) => (
                <td key={t.id} className="py-1 pr-3">
                  <Spoken text={`${p.ro[0]} ${conjugate(verb, t.id, i)}`}>{conjugate(verb, t.id, i)}</Spoken>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-2 text-sm text-muted">
        Причастие: <span className="text-ink">{verb.participle}</span>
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
      <Spoken text={noun.sg} />
      <Spoken text={noun.pl} />
      <span className="opacity-60">с артиклем</span>
      <Spoken text={noun.sgDef} />
      <Spoken text={noun.plDef} />
      <span className="opacity-60">род.-дат.</span>
      <Spoken text={noun.gdSg} />
      <Spoken text={`${noun.pl}lor`} />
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
      <Spoken text={adj.ms} />
      <Spoken text={adj.mp} />
      <span className="opacity-60">ж. род</span>
      <Spoken text={adj.fs} />
      <Spoken text={adj.fp} />
      <span className="col-span-3 mt-1 text-sm opacity-75">Ср. род: в ед.ч. как мужской, во мн.ч. как женский</span>
    </div>
  );
}
