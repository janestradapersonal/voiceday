import "server-only";
import OpenAI from "openai";

let client: OpenAI | null = null;

/**
 * AI provider. Both speak the OpenAI API:
 * - "groq": free tier — Whisper transcription + open models for feedback (no embeddings).
 * - "openai": paid, pay-as-you-go.
 * AI_PROVIDER forces one; otherwise OpenAI is used if its key is set, else Groq.
 */
export type AIProvider = "openai" | "groq";
export function aiProvider(): AIProvider | null {
  const forced = process.env.AI_PROVIDER;
  if (forced === "groq" && process.env.GROQ_API_KEY) return "groq";
  if (forced === "openai" && process.env.OPENAI_API_KEY) return "openai";
  if (process.env.OPENAI_API_KEY) return "openai";
  if (process.env.GROQ_API_KEY) return "groq";
  return null;
}

export class AIError extends Error {
  constructor(
    message: string,
    public readonly kind: "not_configured" | "rate_limited" | "empty" | "invalid_response" | "provider",
  ) {
    super(message);
  }
}

export function getOpenAI() {
  const provider = aiProvider();
  if (!provider) {
    throw new AIError("AI is not configured. Add GROQ_API_KEY (free) or OPENAI_API_KEY to your environment.", "not_configured");
  }
  client ??=
    provider === "groq"
      ? new OpenAI({ apiKey: process.env.GROQ_API_KEY, baseURL: "https://api.groq.com/openai/v1", maxRetries: 2, timeout: 90_000 })
      : new OpenAI({ apiKey: process.env.OPENAI_API_KEY, maxRetries: 2, timeout: 90_000 });
  return client;
}

const isGroq = () => aiProvider() === "groq";
export const models = {
  chat: () => (isGroq() ? process.env.GROQ_MODEL || "openai/gpt-oss-120b" : process.env.OPENAI_MODEL || "gpt-5.4-mini"),
  transcribe: () =>
    isGroq() ? process.env.GROQ_TRANSCRIBE_MODEL || "whisper-large-v3-turbo" : process.env.OPENAI_TRANSCRIBE_MODEL || "gpt-4o-mini-transcribe",
  /** null when the provider has no embeddings API (Groq): personal-memory search is then skipped. */
  embedding: () => (isGroq() ? null : process.env.OPENAI_EMBEDDING_MODEL || "text-embedding-3-small"),
};

/** Converts provider errors into friendly, typed errors. */
export function toAIError(err: unknown): AIError {
  if (err instanceof AIError) return err;
  if (err instanceof OpenAI.APIError) {
    if (err.status === 429) {
      return new AIError("The AI service is busy right now (rate limit). Please try again in a minute.", "rate_limited");
    }
    if (err.status === 401) return new AIError(`The ${isGroq() ? "Groq" : "OpenAI"} API key is invalid.`, "provider");
    return new AIError(`The AI service returned an error (${err.status ?? "network"}).`, "provider");
  }
  return new AIError("Could not reach the AI service.", "provider");
}

/**
 * Calls the chat model with a strict JSON schema and returns parsed JSON.
 * Validation against a zod schema is done by the caller.
 */
export async function structuredCompletion(opts: {
  system: string;
  user: string;
  schemaName: string;
  schema: Record<string, unknown>;
}): Promise<unknown> {
  const openai = getOpenAI();
  const body = {
    model: models.chat(),
    messages: [
      { role: "system" as const, content: opts.system },
      { role: "user" as const, content: opts.user },
    ],
    response_format: {
      type: "json_schema" as const,
      json_schema: { name: opts.schemaName, strict: true, schema: opts.schema },
    },
  };

  let completion;
  try {
    completion = await openai.chat.completions.create({
      ...body,
      reasoning_effort: (process.env.AI_REASONING_EFFORT as "low") || "low",
    });
  } catch (err) {
    // Some models don't accept reasoning_effort: retry once without it.
    if (err instanceof OpenAI.APIError && err.status === 400 && /reasoning/i.test(err.message)) {
      try {
        completion = await openai.chat.completions.create(body);
      } catch (e) {
        throw toAIError(e);
      }
    } else {
      throw toAIError(err);
    }
  }

  const choice = completion.choices[0];
  if (choice?.message?.refusal) throw new AIError("The AI declined to process this content.", "invalid_response");
  const text = choice?.message?.content;
  if (!text) throw new AIError("The AI returned an empty response.", "invalid_response");
  try {
    return JSON.parse(text);
  } catch {
    throw new AIError("The AI returned malformed JSON.", "invalid_response");
  }
}
