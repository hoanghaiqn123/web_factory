import type { SchemaError } from "@web-factory/schema";
import { z } from "zod";
import { AI_PROVIDER_IDS } from "../models/Ai";
import type { AiProviderModels, AiResponse } from "../models/Ai";

const DEFAULT_MAX_OUTPUT_TOKENS = 16_000;
const MAX_OUTPUT_TOKENS = 64_000;

export const generateRequestSchema = z.object({
  provider: z.enum(AI_PROVIDER_IDS),
  model: z.string().min(1),
  system: z.string().optional(),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1) }))
    .min(1),
  maxOutputTokens: z.number().int().positive().max(MAX_OUTPUT_TOKENS).default(DEFAULT_MAX_OUTPUT_TOKENS),
  effort: z.literal("low").optional(),
});

export type GenerateRequestDto = z.input<typeof generateRequestSchema>;
export type GenerateResponseDto = Pick<AiResponse, "text" | "stopReason" | "usage">;
export type ListModelsResponseDto = { providers: AiProviderModels[] };
export type ErrorResponseDto = { error: { code: string; message: string; details?: SchemaError[] } };
