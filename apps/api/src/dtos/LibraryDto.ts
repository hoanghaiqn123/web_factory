import type { BlockManifest } from "@web-factory/schema";
import { z } from "zod";

const MAX_SOURCE_LENGTH = 100_000;

export const publishBlockSchema = z.object({ manifest: z.unknown(), source: z.string().min(1).max(MAX_SOURCE_LENGTH) });
export const projectIdSchema = z.string().regex(/^[a-z0-9][a-z0-9-]{0,62}$/, 'Project id must look like "my-shop"');
export const runFlowSchema = z.object({ from: z.string(), data: z.unknown() });

/** The blocks that can be sections of a wireframe. */
export type ListBlocksResponseDto = { blocks: Pick<BlockManifest, "id" | "description">[] };
