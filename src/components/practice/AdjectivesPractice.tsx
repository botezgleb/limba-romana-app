"use client";

import { ADJECTIVES, adjFor } from "@/lib/adjectives";
import { GENDER_LABEL, NOUNS } from "@/lib/nouns";
import { pick } from "@/lib/text";
import { Drill, type Question } from "../Drill";

function generate(): Question {
  const noun = pick(NOUNS);
  const adj = pick(ADJECTIVES);
  const plural = Math.random() < 0.5;
  const form = adjFor(adj, noun.g, plural);
  const nounForm = plural ? noun.plDef : noun.sgDef;
  return {
    key: `${noun.sg}|${adj.ms}|${plural}`,
    label: `Согласуйте прилагательное · ${plural ? "мн.ч." : "ед.ч."}`,
    prompt: (
      <>
        {nounForm} <span className="text-line-strong">___</span> <span className="text-accent">({adj.ms})</span>
      </>
    ),
    hint: `${noun.ru} — ${adj.ru}`,
    answers: [form, `${nounForm} ${form}`],
    explain: (
      <>
        <div>
          <b>
            {nounForm} {form}
          </b>{" "}
          · {GENDER_LABEL[noun.g]}
          {noun.g === "n" && " — в ед.ч. согласуется как мужской, во мн.ч. как женский"}
        </div>
        <div className="mt-1 opacity-75">
          {adj.ms} · {adj.fs} · {adj.mp} · {adj.fp}
        </div>
      </>
    ),
  };
}

export function AdjectivesPractice() {
  return <Drill mode="adjectives" generate={generate} />;
}
