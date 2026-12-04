import "server-only";
import {
  AiProviderError,
  type AspectRatio,
  type ImageProvider,
  type ImageRequest,
  type ImageResult,
  type TextProvider,
  type TextRequest,
  type TextResult,
} from "../types";

/**
 * OpenAI adapter (images + text) using plain fetch — no SDK lock-in.
 * Models are configurable through environment variables.
 */

const API = "https://api.openai.com/v1";

const SIZES: Record<AspectRatio, string> = {
  "1:1": "1024x1024",
  "3:4": "1024x1536",
  "4:3": "1536x1024",
  "16:9": "1536x1024",
};

/**
 * Retry budget must fit inside the API route's 300s maxDuration:
 * 2 attempts × ≤120s (+ backoff) ≈ 241s worst case.
 */
async function withRetry<T>(fn: () => Promise<T>, attempts = 2): Promise<T> {
  let last: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      last = err;
      const retryable = err instanceof AiProviderError && err.retryable;
      if (!retryable || i === attempts - 1) break;
      await new Promise((r) => setTimeout(r, 800 * 2 ** i));
    }
  }
  throw last;
}

async function check(res: Response): Promise<unknown> {
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const providerMessage =
      (body as { error?: { message?: string } } | null)?.error?.message ?? `HTTP ${res.status}`;
    const retryable = res.status === 429 || res.status >= 500;
    // Content-policy rejections come back as 400; surface them meaningfully.
    const safe =
      res.status === 400 && /safety|policy|moderation/i.test(providerMessage)
        ? "This request was declined by the AI provider's safety system. Try rephrasing it."
        : retryable
          ? "The AI provider is busy or unavailable. Please try again shortly."
          : "The AI provider could not complete this request.";
    console.error("[ai/openai]", res.status, providerMessage);
    throw new AiProviderError(safe, retryable, res.status);
  }
  return body;
}

function decodeImage(body: unknown, model: string): ImageResult {
  const b64 = (body as { data?: { b64_json?: string }[] } | null)?.data?.[0]?.b64_json;
  if (!b64) throw new AiProviderError("The AI provider returned no image.", true);
  return { bytes: Uint8Array.from(Buffer.from(b64, "base64")), mimeType: "image/png", provider: "openai", model };
}

export function createOpenAIImageProvider(apiKey: string, model: string): ImageProvider {
  const timeout = () => AbortSignal.timeout(120_000);
  return {
    id: "openai",
    async generate(req: ImageRequest) {
      return withRetry(async () => {
        const res = await fetch(`${API}/images/generations`, {
          method: "POST",
          headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({ model, prompt: req.prompt, size: SIZES[req.aspectRatio], quality: "medium", n: 1 }),
          signal: req.signal ?? timeout(),
        });
        return decodeImage(await check(res), model);
      });
    },
    async edit(req) {
      return withRetry(async () => {
        const form = new FormData();
        form.append("model", model);
        form.append("prompt", req.prompt);
        form.append("size", SIZES[req.aspectRatio]);
        form.append("quality", "medium");
        const ext = req.sourceImage.mimeType.split("/")[1] ?? "png";
        form.append(
          "image",
          new Blob([req.sourceImage.bytes.slice().buffer as ArrayBuffer], { type: req.sourceImage.mimeType }),
          `source.${ext}`,
        );
        const res = await fetch(`${API}/images/edits`, {
          method: "POST",
          headers: { Authorization: `Bearer ${apiKey}` },
          body: form,
          signal: req.signal ?? timeout(),
        });
        return decodeImage(await check(res), model);
      });
    },
  };
}

export function createOpenAITextProvider(apiKey: string, model: string): TextProvider {
  return {
    id: "openai",
    async complete(req: TextRequest): Promise<TextResult> {
      return withRetry(async () => {
        const res = await fetch(`${API}/chat/completions`, {
          method: "POST",
          headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model,
            messages: [
              { role: "system", content: req.system },
              { role: "user", content: req.user },
            ],
            ...(req.json ? { response_format: { type: "json_object" } } : {}),
            max_completion_tokens: req.maxOutputTokens ?? 4000,
          }),
          signal: req.signal ?? AbortSignal.timeout(110_000),
        });
        const body = (await check(res)) as { choices?: { message?: { content?: string } }[] };
        const text = body.choices?.[0]?.message?.content;
        if (!text) throw new AiProviderError("The AI provider returned an empty response.", true);
        return { text, provider: "openai", model };
      });
    },
  };
}
