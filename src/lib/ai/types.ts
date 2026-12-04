/**
 * Provider-agnostic AI contracts. Application code depends only on these
 * interfaces; concrete providers live in ./providers and are selected by
 * environment configuration in ./registry.
 */

export type AspectRatio = "1:1" | "3:4" | "4:3" | "16:9";

export type ImageRequest = {
  prompt: string;
  aspectRatio: AspectRatio;
  /** Present for edit/redesign requests */
  sourceImage?: { bytes: Uint8Array; mimeType: string };
  signal?: AbortSignal;
};

export type ImageResult = {
  bytes: Uint8Array;
  mimeType: string;
  provider: string;
  model: string;
};

export interface ImageProvider {
  readonly id: string;
  generate(req: ImageRequest): Promise<ImageResult>;
  edit(req: ImageRequest & { sourceImage: NonNullable<ImageRequest["sourceImage"]> }): Promise<ImageResult>;
}

export type TextRequest = {
  system: string;
  user: string;
  /** Ask the model for a JSON object */
  json: boolean;
  maxOutputTokens?: number;
  signal?: AbortSignal;
};

export type TextResult = { text: string; provider: string; model: string };

export interface TextProvider {
  readonly id: string;
  complete(req: TextRequest): Promise<TextResult>;
}

/** Thrown when no provider credentials are configured. Never simulated. */
export class AiNotConfiguredError extends Error {
  constructor(what: string) {
    super(`${what} is not configured.`);
    this.name = "AiNotConfiguredError";
  }
}

/** Provider-side failure with a safe, user-presentable message. */
export class AiProviderError extends Error {
  constructor(
    message: string,
    readonly retryable: boolean,
    readonly status?: number,
  ) {
    super(message);
    this.name = "AiProviderError";
  }
}
