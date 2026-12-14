"use client";

import { useState } from "react";
import { pick } from "@/lib/text";
import { TENSES, VERBS, type TenseId } from "@/lib/verbs";
import { Chips, FieldLabel } from "../Chips";
import { Panel } from "../ui/Panel";
import { Drill, practiceNext } from "../Drill";
import { buildVerb, verbKey } from "./tasks";
import { useLocalStorage } from "../hooks";

export function VerbsPractice() {
  const [tenses, setTenses] = useLocalStorage<TenseId[]>("ro:verbs:tenses", ["prezent", "perfect"]);
  const [verbIds, setVerbIds] = useLocalStorage<string[]>("ro:verbs:list", VERBS.map((v) => v.inf));
  const [showVerbs, setShowVerbs] = useState(false);

  const pool = VERBS.filter((v) => verbIds.includes(v.inf));
  const verbs = pool.length ? pool : VERBS;

  const inPool = new Set(verbs.map((v) => v.inf));
  const next = practiceNext(
    "verbs",
    () => verbKey(pick(verbs).inf, pick(tenses), pick([0, 1, 2, 3, 4, 5])),
    (key) => {
      const [inf, tense] = key.split("|");
      return inPool.has(inf) && tenses.includes(tense as TenseId);
    },
    buildVerb,
  );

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
      <Drill key={`${tenses.join()}|${verbs.map((v) => v.inf).join()}`} statsMode="verbs" next={next} />
    </div>
  );
}
