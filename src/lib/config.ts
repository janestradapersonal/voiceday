export function isSupabaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export function isAIConfigured() {
  return Boolean(process.env.OPENAI_API_KEY || process.env.GROQ_API_KEY);
}

export const RECORDING_LIMITS = {
  min: Number(process.env.NEXT_PUBLIC_MIN_RECORDING_SECONDS ?? 5),
  max: Number(process.env.NEXT_PUBLIC_MAX_RECORDING_SECONDS ?? 300),
  suggested: 120,
};

export const AUDIO_BUCKET = "diary-audio";
export const PHOTO_BUCKET = "day-photos";
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const MAX_AUDIO_BYTES = 25 * 1024 * 1024; // transcription upload limit (OpenAI & Groq)
