import { z } from "zod";
import { blockIdSchema, resolveProps } from "./Block";
import type { BlockManifest } from "./Block";
import { findPrivacyErrors } from "./Privacy";
import { styleIdSchema } from "./Style";
import { toSchemaErrors } from "./SchemaError";
import type { CheckResult, SchemaError } from "./SchemaError";
import { matchesPath } from "./PagePath";
import { findPageLinks, findTypeMismatch } from "./ValueType";
import type { ValueType } from "./ValueType";

/** Repeats the wrong text, because the path of the error only holds a position in a list. */
const mustLookLike = (example: string) => ({
  error: ({ input }: { input?: unknown }) => `"${String(input)}" must look like ${example}`,
});

export const instanceIdSchema = z.string().regex(/^[a-z][a-zA-Z0-9-]*$/, mustLookLike('"signup-form"'));
const PORT_REFERENCE = /^[a-z][a-zA-Z0-9-]*\.[a-zA-Z][a-zA-Z0-9]*$/;
export const pagePathSchema = z
  .string()
  .regex(/^\/$|^(\/:?[a-zA-Z0-9-]+)+$/, mustLookLike('"/", "/products" or "/products/:id"'));

export const blueprintSchema = z.strictObject({
  /** Language of the site. Sets the built-in texts of components, such as "Required". */
  language: z.string().regex(/^[a-z]{2}$/, mustLookLike('"en" or "vi"')),
  /** Id of a style in the library. Sites without one get the neutral look. */
  style: styleIdSchema.optional(),
  blocks: z.array(
    z.strictObject({ id: instanceIdSchema, use: blockIdSchema, props: z.record(z.string(), z.unknown()).optional() }),
  ),
  pages: z.array(z.strictObject({ path: pagePathSchema, blocks: z.array(instanceIdSchema) })),
  connections: z.array(z.strictObject({ from: z.string(), to: z.string() })).default([]),
});
export type Blueprint = z.infer<typeof blueprintSchema>;

/** The manifests of the blocks a blueprint uses, by block id such as "fe.hero@1". */
export type ManifestMap = ReadonlyMap<string, BlockManifest>;

type BlocksInUse = ReadonlyMap<string, BlockManifest>;

/** Checks a whole blueprint. Reports every problem at once, so an agent can fix them in one turn. */
export function parseBlueprint(input: unknown, manifests: ManifestMap): CheckResult<Blueprint> {
  const result = blueprintSchema.safeParse(input);
  if (!result.success) return { ok: false, errors: toSchemaErrors(result.error) };

  const blueprint = result.data;
  const inUse: BlocksInUse = new Map(
    blueprint.blocks.flatMap(({ id, use }) => {
      const manifest = manifests.get(use);
      return manifest ? [[id, manifest] as const] : [];
    }),
  );
  const connectionErrors = findConnectionErrors(blueprint, inUse);
  const errors = [
    ...findBlockErrors(blueprint, inUse),
    ...findPageErrors(blueprint, inUse),
    ...findLinkErrors(blueprint, inUse),
    ...findPrivacyErrors(blueprint, manifests),
    ...connectionErrors,
    // A wrong connection also leaves its ports unused, so reporting both would repeat the same mistake.
    ...(connectionErrors.length === 0 ? findUnusedPorts(blueprint, inUse) : []),
  ];
  return errors.length > 0 ? { ok: false, errors } : { ok: true, value: blueprint };
}

function findBlockErrors({ blocks }: Blueprint, inUse: BlocksInUse): SchemaError[] {
  const duplicates = findDuplicates(blocks.map(({ id }) => id));
  return [
    ...duplicates.map((id) => ({ path: `blocks.${id}`, message: "Id is used more than once" })),
    ...blocks.flatMap(({ id, use, props }) => {
      const manifest = inUse.get(id);
      if (!manifest) return [{ path: `blocks.${id}.use`, message: `Block "${use}" is not in the library` }];
      // Two blocks share this id, so the manifest may belong to the other one.
      if (duplicates.includes(id)) return [];
      const result = resolveProps(manifest, props);
      if (result.ok) return [];
      return result.errors.map(({ path, message }) => ({ path: joinPath(`blocks.${id}.props`, path), message }));
    }),
  ];
}

function findPageErrors({ blocks, pages }: Blueprint, inUse: BlocksInUse): SchemaError[] {
  const ids = new Set(blocks.map(({ id }) => id));
  return [
    ...findDuplicates(pages.map(({ path }) => path)).map((path) => ({
      path: `pages.${path}`,
      message: "Path is used by more than one page",
    })),
    ...pages.flatMap((page) => {
      const path = `pages.${page.path}.blocks`;
      return [
        ...findDuplicates(page.blocks).map((id) => ({ path, message: `Block "${id}" is on this page twice` })),
        ...page.blocks.flatMap((id) => {
          if (!ids.has(id)) return [{ path, message: `Block "${id}" is not in blocks` }];
          const isBackend = inUse.get(id)?.id.startsWith("be.") ?? false;
          return isBackend ? [{ path, message: `"${id}" is a BE block and cannot be on a page` }] : [];
        }),
      ];
    }),
  ];
}

/** Finds links that lead nowhere, such as a menu item for a page that does not exist. */
function findLinkErrors({ blocks, pages }: Blueprint, inUse: BlocksInUse): SchemaError[] {
  const paths = pages.map(({ path }) => path).join(", ") || "none";
  return blocks.flatMap(({ id, props }) => {
    const manifest = inUse.get(id);
    const links = manifest ? findPageLinks(manifest.props, props) : [];
    return [...new Set(links)].flatMap((link) => {
      const [address = "", target] = link.split("#");
      const path = address.split("?")[0] ?? "";
      const matches = pages.filter((page) => (path ? matchesPath(page.path, path) : page.blocks.includes(id)));
      const error = (message: string) => [{ path: `blocks.${id}.props`, message: `Link "${link}": ${message}` }];
      if (path && matches.length === 0) return error(`no such page. Available: ${paths}`);
      const page = target && matches.find((match) => !match.blocks.includes(target));
      if (!page) return [];
      return error(`no block "${target}" on page "${page.path}". Available: ${page.blocks.map((block) => `#${block}`).join(", ")}`);
    });
  });
}

function findConnectionErrors({ blocks, connections }: Blueprint, inUse: BlocksInUse): SchemaError[] {
  const ids = new Set(blocks.map(({ id }) => id));
  const findPort = (reference: string, direction: "in" | "out"): ValueType | string | undefined => {
    if (!PORT_REFERENCE.test(reference)) return `"${reference}" must look like "form.submit"`;
    const [id = "", name = ""] = reference.split(".");
    if (!ids.has(id)) return `Block "${id}" is not in blocks`;
    const manifest = inUse.get(id);
    if (!manifest) return undefined; // Already reported as an unknown block.
    const ports = manifest.ports[direction];
    if (Object.hasOwn(ports, name)) return ports[name];
    return `"${id}" has no ${direction} port "${name}". Available: ${Object.keys(ports).join(", ") || "none"}`;
  };

  const labels = connections.map(({ from, to }) => `${from} -> ${to}`);
  return [
    ...findDuplicates(labels).map((label) => ({ path: `connections.${label}`, message: "Connection is repeated" })),
    ...connections.flatMap(({ from, to }) => {
      const path = `connections.${from} -> ${to}`;
      const source = findPort(from, "out");
      const target = findPort(to, "in");
      const missing = [source, target].filter((port) => typeof port === "string");
      if (missing.length > 0) return missing.map((message) => ({ path, message }));
      const mismatch = typeof source === "object" && typeof target === "object" && findTypeMismatch(source, target);
      return mismatch ? [{ path, message: `Types do not match: ${mismatch}` }] : [];
    }),
  ];
}

/** An unused port means a part that silently does nothing, such as a form that never says whether it worked. */
function findUnusedPorts({ connections }: Blueprint, inUse: BlocksInUse): SchemaError[] {
  const sources = new Set(connections.map(({ from }) => from));
  const targets = new Set(connections.map(({ to }) => to));
  return [...inUse].flatMap(([id, { ports }]) => [
    ...Object.keys(ports.in)
      .filter((name) => !targets.has(`${id}.${name}`))
      .map((name) => ({ path: `connections.${id}.${name}`, message: "Nothing is connected to this in port" })),
    ...Object.keys(ports.out)
      .filter((name) => !sources.has(`${id}.${name}`))
      .map((name) => ({ path: `connections.${id}.${name}`, message: "This out port is not connected to anything" })),
  ]);
}

export function findDuplicates(values: readonly string[]): string[] {
  return [...new Set(values.filter((value, index) => values.indexOf(value) !== index))];
}

function joinPath(base: string, path: string): string {
  return path ? `${base}.${path}` : base;
}
