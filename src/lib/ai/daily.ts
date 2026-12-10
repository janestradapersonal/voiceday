import "server-only";
import { z } from "zod";
import { AIError, structuredCompletion } from "./client";
import { langOf } from "../languages";
import { languageName } from "./diary";
import { MISTAKE_CATEGORIES, type DailyExpression, type DailyMistake, type DailyWord } from "../types";

const categories = Object.keys(MISTAKE_CATEGORIES);

const entrySchema = z.object({
  term: z.string().min(1).max(60),
  level: z.enum(["A1", "A2", "B1", "B2", "C1"]),
  meaning: z.string().min(1),
  translation: z.string().min(1),
  example: z.string().min(1),
  exampleTranslation: z.string().min(1),
  pronunciation: z.string().min(1),
  category: z.string().min(1),
});

const dailySchema = z.object({
  word: entrySchema.extend({ partOfSpeech: z.string() }),
  expression: entrySchema,
  mistake: z.object({
    title: z.string().min(1),
    incorrect: z.string().min(1),
    correct: z.string().min(1),
    explanation: z.string().min(1),
    example: z.string().min(1),
    exampleTranslation: z.string().min(1),
    category: z.string().transform((c) => (categories.includes(c) ? c : "other")),
  }),
});

const entryProps = {
  term: { type: "string" },
  level: { type: "string", enum: ["A1", "A2", "B1", "B2", "C1"] },
  meaning: { type: "string", description: "Simple English explanation (one sentence)." },
  translation: { type: "string", description: "Natural translation into the learner's translation language." },
  example: { type: "string", description: "Natural, everyday example sentence, ideally about daily life or feelings." },
  exampleTranslation: { type: "string" },
  pronunciation: { type: "string", description: "IPA plus a simple respelling, e.g. /əˈtʃiːv/ · uh-CHEEV" },
  category: { type: "string", description: "Short topic tag, e.g. feelings, work, travel." },
};
const entryRequired = Object.keys(entryProps);

const dailyJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["word", "expression", "mistake"],
  properties: {
    word: {
      type: "object",
      additionalProperties: false,
      required: [...entryRequired, "partOfSpeech"],
      properties: { ...entryProps, partOfSpeech: { type: "string" } },
    },
    expression: {
      type: "object",
      additionalProperties: false,
      required: entryRequired,
      properties: { ...entryProps, term: { type: "string", description: "A phrasal verb, idiom or chunk people really use in conversation." } },
    },
    mistake: {
      type: "object",
      additionalProperties: false,
      required: ["title", "incorrect", "correct", "explanation", "example", "exampleTranslation", "category"],
      properties: {
        title: { type: "string", description: "Short headline, e.g. 'Actually ≠ Actualmente'." },
        incorrect: { type: "string" },
        correct: { type: "string" },
        explanation: { type: "string", description: "Max 2 short, beginner-friendly sentences." },
        example: { type: "string" },
        exampleTranslation: { type: "string" },
        category: { type: "string", enum: categories },
      },
    },
  },
};

export async function generateDailyContent(input: {
  level: string | null;
  goals: string[];
  nativeLanguage: string | null;
  translationLanguage: string;
  excludeTerms: string[];
  focusCategory: string | null;
  recentTopics: string[];
  target?: string;
}): Promise<{ word: DailyWord; expression: DailyExpression; mistake: DailyMistake }> {
  const lang = languageName(input.translationLanguage);
  const L = langOf(input.target).name;
  const system =
    `You create one short, high-quality daily ${L} micro-lesson for a language learner who also keeps a voice diary. The word, expression, examples and mistake are all in ${L} (meaning and explanations in simple English). ` +
    "Choose vocabulary people actually use in everyday conversation (avoid academic or rare words). " +
    "The word and expression should be easy to use when talking about one's day, feelings, work or plans, so the learner can practise them in today's diary. " +
    "Translations must be accurate and natural.";

  const user = [
    `Learner level: ${input.level ?? "B1 (unknown)"}`,
    `Goals: ${input.goals.join(", ") || "everyday conversation"}`,
    `Native language: ${input.nativeLanguage ?? "Spanish"}`,
    `Translation language: ${lang}`,
    `Recent diary topics: ${input.recentTopics.join(", ") || "(none yet)"}`,
    input.focusCategory
      ? `The learner keeps making mistakes in: ${MISTAKE_CATEGORIES[input.focusCategory]?.label ?? input.focusCategory}. Make the common mistake about that.`
      : "Pick a very common mistake for speakers of the learner's native language.",
    `Do NOT use any of these already-learned terms: ${input.excludeTerms.slice(0, 200).join(", ") || "(none)"}`,
  ].join("\n");

  const raw = await structuredCompletion({ system, user, schemaName: "daily_lesson", schema: dailyJsonSchema });
  const parsed = dailySchema.safeParse(raw);
  if (!parsed.success) throw new AIError("Daily lesson had an unexpected format.", "invalid_response");

  const excluded = new Set(input.excludeTerms.map((t) => t.toLowerCase()));
  if (excluded.has(parsed.data.word.term.toLowerCase()) || excluded.has(parsed.data.expression.term.toLowerCase())) {
    throw new AIError("AI repeated an already-learned term.", "invalid_response");
  }

  return {
    word: { ...parsed.data.word, translationLanguage: input.translationLanguage },
    expression: { ...parsed.data.expression, translationLanguage: input.translationLanguage },
    mistake: parsed.data.mistake,
  };
}
