import { z } from "zod";
import type { Blueprint } from "./Blueprint";
import type { SchemaError } from "./SchemaError";

/**
 * A change to a blueprint. It is loose on purpose: a patch with a mistake is still kept in the draft,
 * so an agent only has to send the part it got wrong. `parseBlueprint` does the real checks.
 */
export const blueprintPatchSchema = z.object({
  language: z.string().optional().describe('Language of the site, such as "en" or "vi". Required for a new site'),
  style: z.string().optional().describe("Id of a style from search_blocks. Required for a new site"),
  blocks: z
    .array(
      z.object({
        id: z.string().describe('Your name for this block, such as "signup-form". The link "#signup-form" leads to it'),
        use: z.string().optional().describe('Library id, such as "fe.hero@1". Required for a new block'),
        props: z.record(z.string(), z.unknown()).optional().describe("Merged into the current props. null removes one"),
      }),
    )
    .optional(),
  pages: z
    .array(z.object({ path: z.string(), blocks: z.array(z.string()).describe("Block ids from top to bottom") }))
    .optional(),
  connections: z
    .array(z.object({ from: z.string().describe('Out port: "form.submit"'), to: z.string().describe('In port: "save.input"') }))
    .optional(),
  remove: z.array(z.string()).optional().describe('Block ids, page paths, or connections written as "a.b -> c.d"'),
});
export type BlueprintPatch = z.infer<typeof blueprintPatchSchema>;

/** A blueprint that has not been checked yet. */
export type BlueprintDraft = {
  language?: string | undefined;
  style?: string | undefined;
  blocks: NonNullable<BlueprintPatch["blocks"]>;
  pages: NonNullable<BlueprintPatch["pages"]>;
  connections: NonNullable<BlueprintPatch["connections"]>;
};

export function applyPatch(current: BlueprintDraft | Blueprint | undefined, patch: BlueprintPatch): BlueprintDraft {
  const blocks = new Map(current?.blocks.map((block) => [block.id, block]));
  const pages = new Map(current?.pages.map((page) => [page.path, page]));
  const connections = new Map(current?.connections.map((connection) => [toLabel(connection), connection]));

  // Removing comes first, so one patch can replace something.
  for (const key of patch.remove ?? []) {
    for (const items of [blocks, pages, connections]) items.delete(key);
  }
  for (const change of patch.blocks ?? []) {
    const block = blocks.get(change.id);
    blocks.set(change.id, { ...block, ...change, props: mergeProps(block?.props, change.props) });
  }
  for (const page of patch.pages ?? []) pages.set(page.path, page);
  for (const connection of patch.connections ?? []) connections.set(toLabel(connection), connection);

  // Only references to a removed block go with it. A misspelled one stays, so that the check reports it.
  const gone = new Set(patch.remove?.filter((key) => !blocks.has(key)));
  const isPresent = (reference: string) => !gone.has(reference.split(".")[0] ?? "");
  return {
    language: patch.language ?? current?.language,
    style: patch.style ?? current?.style,
    blocks: [...blocks.values()],
    pages: [...pages.values()].map((page) => ({ ...page, blocks: page.blocks.filter(isPresent) })),
    connections: [...connections.values()].filter(({ from, to }) => isPresent(from) && isPresent(to)),
  };
}

/** Drops the connections that have errors, so that an agent only has to send the right ones. */
export function dropWrongConnections(draft: BlueprintDraft, errors: readonly SchemaError[]): BlueprintDraft {
  const paths = new Set(errors.map(({ path }) => path));
  const connections = draft.connections.filter((connection) => !paths.has(`connections.${toLabel(connection)}`));
  return { ...draft, connections };
}

function toLabel({ from, to }: { from: string; to: string }): string {
  return `${from} -> ${to}`;
}

function mergeProps(current: Record<string, unknown> = {}, changes: Record<string, unknown> = {}): Record<string, unknown> {
  return Object.fromEntries(Object.entries({ ...current, ...changes }).filter(([, value]) => value !== null));
}
