export type Level = "A1" | "A2" | "B1" | "B2" | "C1";
export const LEVELS: Level[] = ["A1", "A2", "B1", "B2", "C1"];

export type Profile = {
  id: string;
  display_name: string | null;
  native_language: string | null;
  translation_language: string;
  english_level: Level | null;
  target_language: "en" | "fr";
  french_level: Level | null;
  level_source: "self" | "placement" | null;
  goals: string[];
  daily_minutes: number;
  timezone: string;
  max_recording_seconds: number;
  recording_consent_at: string | null;
  onboarded_at: string | null;
};

export type DailyWord = {
  term: string;
  level: string;
  partOfSpeech?: string;
  meaning: string;
  translation: string;
  translationLanguage: string;
  example: string;
  exampleTranslation: string;
  pronunciation: string;
  category: string;
};

export type DailyExpression = Omit<DailyWord, "partOfSpeech">;

export type DailyMistake = {
  title: string;
  incorrect: string;
  correct: string;
  explanation: string;
  example: string;
  exampleTranslation: string;
  category: string;
};

export type DailySession = {
  id: string;
  session_date: string;
  content_source: "library" | "ai";
  word: DailyWord;
  expression: DailyExpression;
  mistake: DailyMistake;
  review_item_id: string | null;
  word_done: boolean;
  expression_done: boolean;
  review_done: boolean;
  mistake_done: boolean;
};

export type VocabStatus = "learning" | "difficult" | "known" | "mastered";

export type VocabularyItem = {
  id: string;
  term: string;
  kind: "word" | "expression";
  level: string | null;
  meaning: string;
  translation: string | null;
  translation_language: string | null;
  example: string | null;
  example_translation: string | null;
  pronunciation: string | null;
  category: string;
  source: "daily" | "diary" | "manual";
  source_entry_id: string | null;
  status: VocabStatus;
  ease: number;
  interval_days: number;
  repetitions: number;
  due_at: string;
  last_reviewed_at: string | null;
  times_reviewed: number;
  times_failed: number;
  times_used_in_diary: number;
  created_at: string;
};

export type EntryStatus = "uploaded" | "transcribing" | "analyzing" | "ready" | "failed" | "awaiting_ai";

export type DiaryEntry = {
  id: string;
  input_type: "audio" | "text" | "conversation";
  goals_mentioned: string[];
  entry_date: string;
  title: string | null;
  audio_path: string | null;
  audio_mime: string | null;
  duration_seconds: number;
  status: EntryStatus;
  error_message: string | null;
  transcript: string | null;
  word_count: number | null;
  summary: string | null;
  topics: string[];
  mood: string | null;
  estimated_level: string | null;
  used_terms: string[];
  created_at: string;
};

export type Challenge = {
  id: string;
  title: string;
  for_date: string;
  kind: "life" | "english";
  source: "manual" | "diary" | "suggested";
  source_entry_id: string | null;
  status: "pending" | "done" | "skipped";
  completed_at: string | null;
  created_at: string;
};

export type EntryFeedback = {
  corrected_text: string;
  natural_text: string;
  encouragement: string;
  strengths: string[];
};

export type EntryMistake = {
  id: string;
  original: string;
  corrected: string;
  explanation: string;
  example: string | null;
  category: string;
};

export type EntryVocabulary = {
  id: string;
  term: string;
  kind: "word" | "expression";
  meaning: string;
  translation: string | null;
  example: string | null;
  level: string | null;
  from_user: boolean;
  saved_item_id: string | null;
};

export const TRANSLATION_LANGUAGES: { code: string; label: string }[] = [
  { code: "es", label: "Español" },
  { code: "ca", label: "Català" },
  { code: "fr", label: "Français" },
  { code: "pt", label: "Português" },
  { code: "it", label: "Italiano" },
  { code: "de", label: "Deutsch" },
];

export const NATIVE_LANGUAGES = [
  "Spanish", "Catalan", "French", "Portuguese", "Italian", "German", "Arabic", "Chinese", "Other",
];

export const GOALS = [
  { id: "conversation", label: "Everyday conversations", emoji: "💬" },
  { id: "work", label: "Work", emoji: "💼" },
  { id: "travel", label: "Travelling", emoji: "✈️" },
  { id: "personal", label: "Personal development", emoji: "🌱" },
  { id: "study", label: "Studying", emoji: "🎓" },
];

export const MISTAKE_CATEGORIES: Record<string, { label: string; tip: string }> = {
  past_tense: { label: "Past tense", tip: "When you talk about yesterday or earlier today, use the past simple: go → went, have → had, eat → ate." },
  verb_agreement: { label: "Subject–verb agreement", tip: "He / she / it + verb-s in the present: she works, it seems, my brother lives." },
  articles: { label: "Articles (a / an / the)", tip: "Use a/an for something new, the for something specific, and no article for general plurals: I love dogs." },
  prepositions: { label: "Prepositions", tip: "Learn them in chunks: on Monday, in July, at night, depend on, good at, interested in." },
  word_choice: { label: "Word choice", tip: "Watch out for false friends: actually ≠ actualmente, sensible ≠ sensible, assist ≠ asistir." },
  word_order: { label: "Word order", tip: "English likes Subject + Verb + Object, and adjectives before nouns: a big red car." },
  verb_forms: { label: "Verb forms", tip: "After 'want / need / decide' use to + verb; after 'enjoy / finish / avoid' use verb-ing." },
  pronouns: { label: "Pronouns", tip: "English always needs a subject: 'It is raining', not 'Is raining'." },
  plurals: { label: "Plurals & countables", tip: "Some nouns are uncountable: information, advice, furniture — never 'informations'." },
  other: { label: "Other", tip: "Read the corrected version aloud once — saying it helps it stick." },
};

export type DailyCheckin = {
  id: string;
  checkin_date: string;
  message: string;
  questions: string[];
  needs_support: boolean;
  source: "ai" | "template";
  created_at: string;
};

export type DayPhoto = {
  id: string;
  photo_date: string;
  path: string;
  caption: string | null;
  created_at: string;
};
