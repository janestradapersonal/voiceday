/** Short placement test: 12 questions, 2–3 per level. The result is an estimate, not a certification. */
export const PLACEMENT_QUESTIONS: { level: "A1" | "A2" | "B1" | "B2" | "C1"; q: string; options: string[]; answer: number }[] = [
  { level: "A1", q: "My sister ___ a teacher.", options: ["am", "is", "are", "be"], answer: 1 },
  { level: "A1", q: "___ you like coffee?", options: ["Does", "Are", "Do", "Is"], answer: 2 },
  { level: "A2", q: "Yesterday I ___ to the cinema with friends.", options: ["go", "goed", "went", "have gone"], answer: 2 },
  { level: "A2", q: "There isn't ___ milk in the fridge.", options: ["some", "any", "many", "a"], answer: 1 },
  { level: "A2", q: "She's ___ than her brother.", options: ["more tall", "taller", "tallest", "the taller"], answer: 1 },
  { level: "B1", q: "I've lived here ___ 2019.", options: ["for", "since", "from", "during"], answer: 1 },
  { level: "B1", q: "If it rains tomorrow, we ___ at home.", options: ["stay", "will stay", "would stay", "stayed"], answer: 1 },
  { level: "B1", q: "I'm really looking forward ___ you.", options: ["to see", "seeing", "to seeing", "see"], answer: 2 },
  { level: "B2", q: "If I ___ about the traffic, I would have left earlier.", options: ["knew", "had known", "would know", "have known"], answer: 1 },
  { level: "B2", q: "She suggested ___ a taxi.", options: ["to take", "taking", "take", "that taking"], answer: 1 },
  { level: "C1", q: "___ had I arrived than the meeting started.", options: ["Hardly", "No sooner", "As soon", "Barely"], answer: 1 },
  { level: "C1", q: "The project was a success, ___ the tight deadline.", options: ["despite of", "although", "notwithstanding", "even"], answer: 2 },
];

export function scorePlacement(answers: number[]) {
  const levels = ["A1", "A2", "B1", "B2", "C1"] as const;
  let result: (typeof levels)[number] = "A1";
  for (const level of levels) {
    const qs = PLACEMENT_QUESTIONS.map((q, i) => ({ ...q, i })).filter((q) => q.level === level);
    const correct = qs.filter((q) => answers[q.i] === q.answer).length;
    if (correct / qs.length >= 0.5) result = level;
    else break;
  }
  return result;
}
