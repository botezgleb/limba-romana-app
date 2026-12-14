"use client";

import { NOUNS, NOUN_TASKS, type NounTaskId } from "@/lib/nouns";
import { pick } from "@/lib/text";
import { Chips, FieldLabel } from "../Chips";
import { Panel } from "../ui/Panel";
import { Drill, practiceNext } from "../Drill";
import { buildNoun, nounKey } from "./tasks";
import { useLocalStorage } from "../hooks";

export function NounsPractice() {
  const [tasks, setTasks] = useLocalStorage<NounTaskId[]>("ro:nouns:tasks", ["gender", "sgDef", "pl"]);

  const next = practiceNext(
    "nouns",
    () => nounKey(pick(NOUNS).sg, pick(tasks)),
    (key) => tasks.some((t) => key.endsWith(`|${t}`)),
    buildNoun,
  );

  return (
    <div className="space-y-6">
      <Panel title="Настройки" index="01" bodyClassName="space-y-4 p-5 sm:px-6">
        <FieldLabel>Что тренируем</FieldLabel>
        <Chips options={NOUN_TASKS.map((t) => ({ id: t.id, label: t.label, title: t.hint }))} selected={tasks} onChange={setTasks} />
      </Panel>
      <Drill key={tasks.join()} statsMode="nouns" next={next} />
    </div>
  );
}
