"use client";

import { NOUNS, NOUN_TASKS, nounForm, type NounTaskId } from "@/lib/nouns";
import { pick } from "@/lib/text";
import { Chips } from "../Chips";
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
      <section className="space-y-3">
        <div className="text-sm font-medium text-stone-700">Что тренируем</div>
        <Chips options={NOUN_TASKS.map((t) => ({ id: t.id, label: t.label, title: t.hint }))} selected={tasks} onChange={setTasks} />
      </section>
      <Drill key={tasks.join()} mode="nouns" generate={generate} />
    </div>
  );
}
