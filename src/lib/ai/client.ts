import "server-only";
import OpenAI from "openai";

let client: OpenAI | null = null;

export class AIError extends Error {
  constructor(
    message: string,
    public readonly kind: "not_configured" | "rate_limited" | "empty" | "invalid_response" | "provider",
  ) {
    super(message);
  }
}

export function getOpenAI() {
  if (!process.env.OPENAI_API_KEY) {
    throw new AIError("AI is not configured. Add OPENAI_API_KEY to your environment.", "not_configured");
  }
  client ??= new OpenAI({ apiKey: process.env.OPENAI_API_KEY, maxRetries: 2, timeout: 90_000 });
  return client;
}

export const models = {
  chat: () => process.env.OPENAI_MODEL || "gpt-5.4-mini",
  transcribe: () => process.env.OPENAI_TRANSCRIBE_MODEL || "gpt-4o-mini-transcribe",
  embedding: () => process.env.OPENAI_EMBEDDING_MODEL || "text-embedding-3-small",
};

/** Converts provider errors into friendly, typed errors. */
export function toAIError(err: unknown): AIError {
  if (err instanceof AIError) return err;
  if (err instanceof OpenAI.APIError) {
    if (err.status === 429) {
      return new AIError("The AI service is busy right now (rate limit). Please try again in a minute.", "rate_limited");
    }
    if (err.status === 401) return new AIError("The OpenAI API key is invalid.", "provider");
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
      reasoning_effort: (process.env.OPENAI_REASONING_EFFORT as "low") || "low",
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
