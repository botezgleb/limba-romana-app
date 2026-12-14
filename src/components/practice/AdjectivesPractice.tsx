"use client";

import { Drill, practiceNext } from "../Drill";
import { buildAdj, randomAdjKey } from "./tasks";

const next = practiceNext("adjectives", randomAdjKey, () => true, buildAdj);

export function AdjectivesPractice() {
  return <Drill statsMode="adjectives" next={next} />;
}
