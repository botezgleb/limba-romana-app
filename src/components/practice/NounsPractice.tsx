"use client";

import { NOUNS, NOUN_TASKS, nounForm, type NounTaskId } from "@/lib/nouns";
import { pick } from "@/lib/text";
import { Chips, FieldLabel } from "../Chips";
import { Panel } from "../ui/Panel";
import { NounTable } from "../FormTables";
import { Drill, type Question } from "../Drill";
import { useLocalStorage } from "../hooks";

export function NounsPractice() {
  const [tasks, setTasks] = useLocalStorage<NounTaskId[]>("ro:nouns:tasks", ["gender", "sgDef", "pl"]);

  function generate(): Question {
    const noun = pick(NOUNS);
    const task = pick(tasks);
    const meta = NOUN_TASKS.find((t) => t.id === task)!;
    const base = {
      label: meta.label,
      prompt: noun.sg,
      hint: noun.ru,
      explain: <NounTable noun={noun} />,
    };
    if (task === "gender") {
      return {
        ...base,
        key: `${noun.sg}|gender`,
        label: "Какого рода слово?",
        answers: [noun.g],
        choices: [
          { value: "m", label: "masculin" },
          { value: "f", label: "feminin" },
          { value: "n", label: "neutru" },
        ],
      };
    }
    return { ...base, key: `${noun.sg}|${task}`, answers: [nounForm(noun, task)] };
  }

  return (
    <div className="space-y-6">
      <Panel title="Настройки" index="01" bodyClassName="space-y-4 p-5 sm:px-6">
        <FieldLabel>Что тренируем</FieldLabel>
        <Chips options={NOUN_TASKS.map((t) => ({ id: t.id, label: t.label, title: t.hint }))} selected={tasks} onChange={setTasks} />
      </Panel>
      <Drill key={tasks.join()} mode="nouns" generate={generate} />
    </div>
  );
}
