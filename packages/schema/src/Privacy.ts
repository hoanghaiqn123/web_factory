import type { BlockManifest } from "./Block";
import type { Blueprint, ManifestMap } from "./Blueprint";
import type { SchemaError } from "./SchemaError";

const PERSONAL_FIELD_TYPES = new Set(["email", "tel"]);

type Field = { name: string; type?: string };
type PublicList = { id: string; prop: string; columns: string[] };

/** Finds public lists with a column that a form of the site fills with personal data. */
export function findPrivacyErrors(blueprint: Blueprint, manifests: ManifestMap): SchemaError[] {
  const personal = new Set(
    blueprint.blocks.flatMap(({ use, props }) => listPersonalNames(manifests.get(use), props)),
  );
  return findPublicLists(blueprint, manifests).flatMap(({ id, prop, columns }) =>
    columns
      .filter((column) => personal.has(column))
      .map((column) => ({
        path: `blocks.${id}.props.${prop}`,
        message: `"${column}" is personal data and every visitor can see this list. Leave it out`,
      })),
  );
}

/** The columns every visitor can see, to show to the owner of the site. Code cannot know what people type in them. */
export function listPublicColumns(blueprint: Blueprint, manifests: ManifestMap): string[] {
  return [...new Set(findPublicLists(blueprint, manifests).flatMap(({ columns }) => columns))];
}

function findPublicLists({ blocks }: Blueprint, manifests: ManifestMap): PublicList[] {
  return blocks.flatMap(({ id, use, props }) => {
    const prop = manifests.get(use)?.privacy?.publicProp;
    const columns = prop ? props?.[prop] : undefined;
    return prop && Array.isArray(columns) ? [{ id, prop, columns: columns as string[] }] : [];
  });
}

function listPersonalNames(manifest: BlockManifest | undefined, props: Record<string, unknown> = {}): string[] {
  const { personal = [], fieldsProp } = manifest?.privacy ?? {};
  const fields = fieldsProp && props[fieldsProp];
  if (!Array.isArray(fields)) return personal;
  // The props may still be wrong here, which other checks report.
  const names = (fields as Partial<Field>[]).flatMap(({ name, type }) =>
    name && type && PERSONAL_FIELD_TYPES.has(type) ? [name] : [],
  );
  return [...personal, ...names];
}
