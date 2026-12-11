import type { Lesson } from "./lessons";
import { VOCAB_EN } from "./vocab-en";
import { VOCAB_FR } from "./vocab-fr";

/** One word in a vocabulary stop: Spanish translation and/or an English meaning, plus an example. */
export type VocabItem = { term: string; translation?: string; meaning?: string; example: string };

const EXTRA: Record<string, [string, string, string][]> = { ...VOCAB_EN, ...VOCAB_FR };

/** All the vocabulary of a lesson: the lesson's key words + its topic words. */
export const vocabFor = (lesson: Lesson): VocabItem[] => [
  ...lesson.words.map((w) => ({ term: w.term, meaning: w.meaning, example: w.example })),
  ...(EXTRA[lesson.id] ?? []).map(([term, translation, example]) => ({ term, translation, example })),
];

/** The mini vocabulary stop after a lesson is stored in lesson_progress under this id. */
export const wordsStopId = (lessonId: string) => `${lessonId}:words`;
