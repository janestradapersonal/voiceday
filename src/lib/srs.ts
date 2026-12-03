import type { VocabStatus } from "./types";

export type Rating = "again" | "hard" | "good" | "easy";

type SrsState = { ease: number; interval_days: number; repetitions: number; times_failed: number };

/**
 * SM-2 inspired scheduler. Returns the next state, due date and status.
 * - "again" resets the item and flags it as difficult.
 * - Items with a 21+ day interval become "mastered" and stop appearing often.
 */
export function schedule(state: SrsState, rating: Rating, now = new Date()) {
  let { ease, interval_days, repetitions, times_failed } = state;

  if (rating === "again") {
    repetitions = 0;
    interval_days = 1;
    ease = Math.max(1.3, ease - 0.2);
    times_failed += 1;
  } else {
    const q = rating === "hard" ? 3 : rating === "good" ? 4 : 5;
    ease = Math.max(1.3, ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
    repetitions += 1;
    if (repetitions === 1) interval_days = rating === "easy" ? 4 : rating === "hard" ? 1 : 2;
    else if (repetitions === 2) interval_days = rating === "easy" ? 10 : rating === "hard" ? 3 : 6;
    else interval_days = Math.round(interval_days * ease * (rating === "hard" ? 0.6 : rating === "easy" ? 1.3 : 1));
  }

  const due = new Date(now);
  due.setUTCDate(due.getUTCDate() + interval_days);

  let status: VocabStatus;
  if (rating === "again" || (times_failed >= 2 && repetitions < 2)) status = "difficult";
  else if (interval_days >= 21) status = "mastered";
  else if (repetitions >= 2) status = "known";
  else status = "learning";

  return { ease, interval_days, repetitions, times_failed, due_at: due.toISOString(), status };
}
