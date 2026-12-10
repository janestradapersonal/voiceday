import { THEORY_A1 } from "./theory-a1";
import { THEORY_A2 } from "./theory-a2";
import { THEORY_B } from "./theory-b";
import { THEORY_FR_A1 } from "./theory-fr-a1";
import { THEORY_FR_B } from "./theory-fr-b";

/** One bite-size theory card: a short explanation, an optional table, examples (with audio) and a tip. */
export type TheoryCard = {
  title: string;
  body?: string;
  table?: { head: string[]; rows: string[][] };
  examples?: string[];
  tip?: string;
};

const ALL: Record<string, TheoryCard[]> = { ...THEORY_A1, ...THEORY_A2, ...THEORY_B, ...THEORY_FR_A1, ...THEORY_FR_B };

export const theoryFor = (lessonId: string): TheoryCard[] => ALL[lessonId] ?? [];
