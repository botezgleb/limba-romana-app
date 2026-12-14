"use client";

import { useState } from "react";
import { pick } from "@/lib/text";
import { PERSONS, TENSES, VERBS, acceptedForms, type TenseId } from "@/lib/verbs";
import { Chips, FieldLabel } from "../Chips";
import { Panel } from "../ui/Panel";
import { ConjTable } from "../FormTables";
import { Drill, type Question } from "../Drill";
import { useLocalStorage } from "../hooks";

export function VerbsPractice() {
  const [tenses, setTenses] = useLocalStorage<TenseId[]>("ro:verbs:tenses", ["prezent", "perfect"]);
  const [verbIds, setVerbIds] = useLocalStorage<string[]>("ro:verbs:list", VERBS.map((v) => v.inf));
  const [showVerbs, setShowVerbs] = useState(false);

  const pool = VERBS.filter((v) => verbIds.includes(v.inf));
  const verbs = pool.length ? pool : VERBS;

  function generate(): Question {
    const verb = pick(verbs);
    const tenseId = pick(tenses);
    const tense = TENSES.find((t) => t.id === tenseId)!;
    const p = pick([0, 1, 2, 3, 4, 5]);
    return {
      key: `${verb.inf}|${tenseId}|${p}`,
      label: `${tense.ro} · ${tense.ru}`,
      prompt: (
        <>
          <span className="text-accent">{PERSONS[p].ro.join(" / ")}</span> · a {verb.inf}
        </>
      ),
      hint: `${PERSONS[p].ru} — ${verb.ru}`,
      answers: acceptedForms(verb, tenseId, p),
      explain: <ConjTable verb={verb} tense={tenseId} highlight={p} />,
    };
  }

  return (
    <div className="space-y-6">
      <Panel title="Настройки" index="01" bodyClassName="space-y-4 p-5 sm:px-6">
        <FieldLabel>Времена</FieldLabel>
        <Chips
          options={TENSES.map((t) => ({ id: t.id, label: t.ro, title: `${t.ru}: ${t.example}` }))}
          selected={tenses}
          onChange={setTenses}
        />
        <button onClick={() => setShowVerbs((s) => !s)} className="mono-label text-accent transition hover:text-ink">
          Глаголы: {verbs.length} из {VERBS.length} {showVerbs ? "· скрыть" : "· выбрать"}
        </button>
        {showVerbs && (
          <div>
            <div className="flex gap-4">
              <button className="mono-label text-muted transition hover:text-accent" onClick={() => setVerbIds(VERBS.map((v) => v.inf))}>
                выбрать все
              </button>
              <button className="mono-label text-muted transition hover:text-accent" onClick={() => setVerbIds(VERBS.slice(0, 2).map((v) => v.inf))}>
                только a fi / a avea
              </button>
            </div>
            <Chips
              options={VERBS.map((v) => ({ id: v.inf, label: `a ${v.inf}`, title: v.ru }))}
              selected={verbIds}
              onChange={setVerbIds}
            />
          </div>
        )}
      </Panel>
      <Drill key={`${tenses.join()}|${verbs.map((v) => v.inf).join()}`} mode="verbs" generate={generate} />
    </div>
  );
}
