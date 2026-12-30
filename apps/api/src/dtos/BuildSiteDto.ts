import { z } from "zod";
import { AI_PROVIDER_IDS } from "../models/Ai";
import type { BuildSiteResult } from "../models/Agent";

const MAX_PROMPT_LENGTH = 10_000;

export const buildSiteSchema = z.object({
  provider: z.enum(AI_PROVIDER_IDS),
  model: z.string().min(1),
  prompt: z.string().trim().min(1).max(MAX_PROMPT_LENGTH),
});

export type BuildSiteRequestDto = z.input<typeof buildSiteSchema>;
export type BuildSiteResponseDto = BuildSiteResult & {
  previewPath: string;
  /** Columns of saved data that every visitor can see. */
  publicColumns: string[];
};
