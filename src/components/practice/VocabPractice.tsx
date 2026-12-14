"use client";

import { ENTRIES, KIND_LABEL, roAnswersFor, ruAnswersFor, type Kind } from "@/lib/dictionary";
import { pick } from "@/lib/text";
import { Chips, FieldLabel } from "../Chips";
import { Panel } from "../ui/Panel";
import { Drill, type Question } from "../Drill";
import { useLocalStorage } from "../hooks";

type Dir = "ru-ro" | "ro-ru";

const KINDS: Kind[] = ["nouns", "verbs", "adjectives", "other"];

export function VocabPractice() {
  const [kinds, setKinds] = useLocalStorage<Kind[]>("ro:vocab:kinds", KINDS);
  const [dirs, setDirs] = useLocalStorage<Dir[]>("ro:vocab:dirs", ["ru-ro"]);

  const pool = ENTRIES.filter((e) => kinds.includes(e.kind));

  function generate(): Question {
    const e = pick(pool);
    const dir = pick(dirs);
    const note = e.kind === "other" && e.word.note ? <div className="mt-1">{e.word.note}</div> : null;
    if (dir === "ru-ro") {
      const answers = roAnswersFor(e);
      // без дублей «a merge» / «merge»
      const shown = answers.filter((a) => !answers.includes(`a ${a}`));
      return {
        key: `${e.id}|${dir}`,
        label: `Переведите на румынский · ${e.tag}`,
        prompt: e.ru,
        answers,
        explain: (
          <>
            {shown.length > 1 && <div>Подходит любой вариант: {shown.join(", ")}</div>}
            {note}
          </>
        ),
      };
    }
    return {
      key: `${e.id}|${dir}`,
      label: `Переведите на русский · ${e.tag}`,
      prompt: e.ro,
      answers: ruAnswersFor(e),
      explain: (
        <>
          <div>Перевод: {e.ru}</div>
          {note}
        </>
      ),
    };
  }

  return (
    <div className="space-y-6">
      <Panel title="Настройки" index="01" bodyClassName="flex flex-wrap gap-x-10 gap-y-5 p-5 sm:px-6">
        <div>
          <FieldLabel>Слова</FieldLabel>
          <Chips options={KINDS.map((k) => ({ id: k, label: KIND_LABEL[k] }))} selected={kinds} onChange={setKinds} />
        </div>
        <div>
          <FieldLabel>Направление</FieldLabel>
          <Chips
            options={[
              { id: "ru-ro", label: "RU → RO" },
              { id: "ro-ru", label: "RO → RU" },
            ]}
            selected={dirs}
            onChange={setDirs}
          />
        </div>
      </Panel>
      <Drill key={`${kinds.join()}|${dirs.join()}`} mode="vocab" generate={generate} />
    </div>
  );
}
