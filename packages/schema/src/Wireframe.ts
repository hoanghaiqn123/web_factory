import { z } from "zod";
import { blockIdSchema } from "./Block";
import { findDuplicates, instanceIdSchema, pagePathSchema } from "./Blueprint";
import type { ManifestMap } from "./Blueprint";
import type { BlueprintDraft } from "./BlueprintPatch";
import { toSchemaErrors } from "./SchemaError";
import type { CheckResult, SchemaError } from "./SchemaError";
import { styleIdSchema } from "./Style";

/** The outline of a site that a person approves before blocks are assembled. */
export const wireframeSchema = z.strictObject({
  language: z.string().regex(/^[a-z]{2}$/).describe('Language of the site, such as "en" or "vi"'),
  style: styleIdSchema.describe("Id of a style from the list"),
  sections: z
    .array(
      z.strictObject({
        id: instanceIdSchema.describe('Short name such as "prices"'),
        use: blockIdSchema.describe('Library id, such as "fe.hero@1"'),
        summary: z.string().trim().max(500).describe("What this section says or does, in one short sentence for the user"),
      }),
    )
    .max(60),
  pages: z
    .array(
      z.strictObject({
        path: pagePathSchema.describe('"/" for the home page'),
        name: z.string().trim().min(1).max(60).describe("Short page name for the user"),
        sections: z.array(z.string()).describe("Section ids from top to bottom. Pages can share a section, such as the menu"),
      }),
    )
    .min(1)
    .max(20),
});
export type Wireframe = z.infer<typeof wireframeSchema>;

/** Checks a wireframe and leaves out the sections that are on no page. */
export function parseWireframe(input: unknown, manifests: ManifestMap): CheckResult<Wireframe> {
  const result = wireframeSchema.safeParse(input);
  if (!result.success) return { ok: false, errors: toSchemaErrors(result.error) };

  const wireframe = result.data;
  const errors = [...findSectionErrors(wireframe, manifests), ...findPageErrors(wireframe)];
  return errors.length > 0 ? { ok: false, errors } : { ok: true, value: dropUnusedSections(wireframe) };
}

export function dropUnusedSections(wireframe: Wireframe): Wireframe {
  const used = new Set(wireframe.pages.flatMap(({ sections }) => sections));
  return { ...wireframe, sections: wireframe.sections.filter(({ id }) => used.has(id)) };
}

/** Everything the wireframe already decides, so an agent only has to add the contents and the connections. */
export function toBlueprintDraft({ language, style, sections, pages }: Wireframe): BlueprintDraft {
  return {
    language,
    style,
    blocks: sections.map(({ id, use }) => ({ id, use })),
    pages: pages.map(({ path, sections: blocks }) => ({ path, blocks })),
    connections: [],
  };
}

function findSectionErrors({ sections }: Wireframe, manifests: ManifestMap): SchemaError[] {
  return [
    ...findDuplicates(sections.map(({ id }) => id)).map((id) => ({ path: `sections.${id}`, message: "Id is used more than once" })),
    ...sections.flatMap(({ id, use }) => {
      const path = `sections.${id}.use`;
      if (!use.startsWith("fe.")) return [{ path, message: `"${use}" is a BE block. Sections use fe. blocks only` }];
      return manifests.has(use) ? [] : [{ path, message: `Block "${use}" is not in the library` }];
    }),
  ];
}

function findPageErrors({ sections, pages }: Wireframe): SchemaError[] {
  const ids = new Set(sections.map(({ id }) => id));
  return [
    ...findDuplicates(pages.map(({ path }) => path)).map((path) => ({ path: `pages.${path}`, message: "Path is used by more than one page" })),
    ...pages.flatMap((page) => {
      const path = `pages.${page.path}.sections`;
      return [
        ...findDuplicates(page.sections).map((id) => ({ path, message: `Section "${id}" is on this page twice` })),
        ...page.sections.filter((id) => !ids.has(id)).map((id) => ({ path, message: `Section "${id}" is not in sections` })),
      ];
    }),
  ];
}
