import { resolveProps } from "@web-factory/schema";
import type { BlockManifest } from "@web-factory/schema";
import type { Project } from "../models/Library";

export type ResolvedBlock = { manifest: BlockManifest; props: Record<string, unknown> };

export function findManifest({ blueprint, library }: Project, id: string): BlockManifest | undefined {
  const use = blueprint.blocks.find((block) => block.id === id)?.use;
  return use ? library.get(use)?.manifest : undefined;
}

/** Fills in the default props. The blueprint was checked when it was saved, so a mismatch is our mistake. */
export function resolveBlock(project: Project, id: string): ResolvedBlock {
  const manifest = findManifest(project, id);
  const props = project.blueprint.blocks.find((block) => block.id === id)?.props;
  const resolved = manifest && resolveProps(manifest, props);
  if (!manifest || !resolved?.ok) throw new Error(`Block "${id}" does not match its saved blueprint.`);
  return { manifest, props: resolved.value };
}

/** Accepts a block id or a port, such as "form" or "form.submit". */
export function isFrontend(project: Project, reference: string): boolean {
  const [id = ""] = reference.split(".");
  return findManifest(project, id)?.id.startsWith("fe.") ?? false;
}
