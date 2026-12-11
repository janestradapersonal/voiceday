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

/** The speaking stop after a lesson (between the lesson and its vocabulary). */
export const speakStopId = (lessonId: string) => `${lessonId}:speak`;

/**
 * Where "Start today" takes you on the path: the first open stop of a kind you haven't done
 * today (theory = a lesson, speak, vocabulary). Returns "lesson:id" | "speak:id" | "words:id".
 */
export function nextStopFor(
  lessons: { id: string }[],
  stars: Map<string, number>,
  nextLessonId: string,
  today: { theory: boolean; speak: boolean; vocab: boolean },
  isOpen: (id: string) => boolean,
) {
  const done = lessons.filter((l) => stars.has(l.id) && isOpen(l.id));
  const speak = !today.speak ? done.find((l) => !stars.has(speakStopId(l.id))) : undefined;
  const words = done.find((l) => !stars.has(wordsStopId(l.id)));
  if (!today.theory) return `lesson:${nextLessonId}`;
  if (speak) return `speak:${speak.id}`;
  if (!today.vocab && words) return `words:${words.id}`;
  if (!today.vocab) return `lesson:${nextLessonId}`; // no vocabulary stop open: do a lesson first
  return `lesson:${nextLessonId}`;
}
