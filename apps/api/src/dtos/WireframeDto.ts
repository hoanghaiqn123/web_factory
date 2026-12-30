import type { Wireframe } from "@web-factory/schema";
import { z } from "zod";
import type { AgentResult } from "../models/Agent";
import { AI_PROVIDER_IDS } from "../models/Ai";
import type { ProjectResponseDto } from "./ProjectDto";

const MAX_PROMPT_LENGTH = 10_000;
const modelSchema = z.object({ provider: z.enum(AI_PROVIDER_IDS), model: z.string().min(1) });

export const drawWireframeSchema = modelSchema.extend({ prompt: z.string().trim().min(1).max(MAX_PROMPT_LENGTH) });
export type DrawWireframeRequestDto = z.input<typeof drawWireframeSchema>;

/** The service checks the wireframe itself, together with the library. */
export const saveWireframeSchema = z.object({ wireframe: z.unknown() });
export type SaveWireframeRequestDto = { wireframe: Wireframe };

/** Holds the wireframe the user approved, so a change that is still being saved cannot get lost. */
export const buildSiteSchema = modelSchema.extend({ wireframe: z.unknown() });
export type BuildSiteRequestDto = z.input<typeof modelSchema> & SaveWireframeRequestDto;

export type AgentResponseDto = AgentResult & {
  /** Missing when nothing was saved. */
  project?: ProjectResponseDto | undefined;
};
