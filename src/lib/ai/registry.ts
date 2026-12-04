import "server-only";
import { AiNotConfiguredError, type ImageProvider, type TextProvider } from "./types";
import { createOpenAIImageProvider, createOpenAITextProvider } from "./providers/openai";

type Env = Record<string, string | undefined>;

/**
 * Provider selection. Add a new provider by implementing ImageProvider /
 * TextProvider and registering it here — no application code changes.
 *
 *   AI_IMAGE_PROVIDER=openai   (default when OPENAI_API_KEY is set)
 *   AI_TEXT_PROVIDER=openai
 */
export function aiStatus(env: Env = process.env) {
  return {
    image: Boolean(env.OPENAI_API_KEY) && (env.AI_IMAGE_PROVIDER ?? "openai") === "openai",
    text: Boolean(env.OPENAI_API_KEY) && (env.AI_TEXT_PROVIDER ?? "openai") === "openai",
  };
}

export function getImageProvider(env: Env = process.env): ImageProvider {
  const id = env.AI_IMAGE_PROVIDER ?? "openai";
  if (id === "openai" && env.OPENAI_API_KEY) {
    return createOpenAIImageProvider(env.OPENAI_API_KEY, env.OPENAI_IMAGE_MODEL || "gpt-image-1");
  }
  throw new AiNotConfiguredError("AI image generation");
}

export function getTextProvider(env: Env = process.env): TextProvider {
  const id = env.AI_TEXT_PROVIDER ?? "openai";
  if (id === "openai" && env.OPENAI_API_KEY) {
    return createOpenAITextProvider(env.OPENAI_API_KEY, env.OPENAI_TEXT_MODEL || "gpt-4.1-mini");
  }
  throw new AiNotConfiguredError("AI text generation");
}
