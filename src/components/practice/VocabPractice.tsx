"use client";

import { ENTRIES, KIND_LABEL, type Kind } from "@/lib/dictionary";
import { pick } from "@/lib/text";
import { Chips, FieldLabel } from "../Chips";
import { Panel } from "../ui/Panel";
import { Drill, practiceNext } from "../Drill";
import { useLocalStorage } from "../hooks";
import { buildVocab, entryOfVocabKey, vocabKey, type Dir } from "./tasks";

const KINDS: Kind[] = ["nouns", "verbs", "adjectives", "other"];

export function VocabPractice() {
  const [kinds, setKinds] = useLocalStorage<Kind[]>("ro:vocab:kinds", KINDS);
  const [dirs, setDirs] = useLocalStorage<Dir[]>("ro:vocab:dirs", ["ru-ro"]);

  const pool = ENTRIES.filter((e) => kinds.includes(e.kind));

  const next = practiceNext(
    "vocab",
    () => vocabKey(pick(pool).id, pick(dirs)),
    (key) => {
      const e = entryOfVocabKey(key);
      return !!e && kinds.includes(e.kind) && dirs.some((d) => key.endsWith(`|${d}`));
    },
    buildVocab,
  );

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
      <Drill key={`${kinds.join()}|${dirs.join()}`} statsMode="vocab" next={next} peekable />
    </div>
  );
}
