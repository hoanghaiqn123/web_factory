import { describe, expect, it } from "vitest";
import { listPublicColumns, parseBlockManifest, parseBlueprint } from "../src";
import type { BlockManifest } from "../src";

const NAMES = { type: "array", items: { type: "string" } } as const;
const FIELD = { type: "object", properties: { name: { type: "string" }, type: { type: "string" } } } as const;
const create = (id: string, props: BlockManifest["props"]["properties"], privacy: BlockManifest["privacy"]): BlockManifest => ({
  id,
  description: "Test.",
  props: { type: "object", properties: props },
  ports: { in: {}, out: {} },
  permissions: [],
  privacy,
});
const MANIFESTS = new Map(
  [
    create("fe.form@1", { fields: { type: "array", items: FIELD } }, { fieldsProp: "fields" }),
    create("fe.email-form@1", {}, { personal: ["email"] }),
    create("be.list@1", { columns: NAMES }, { publicProp: "columns" }),
  ].map((manifest) => [manifest.id, manifest]),
);
const FIELDS = [{ name: "guest" }, { name: "contact", type: "tel" }, { name: "day", type: "date" }];
const createSite = (columns: string[]) => ({
  language: "en",
  blocks: [
    { id: "form", use: "fe.form@1", props: { fields: FIELDS } },
    { id: "news", use: "fe.email-form@1" },
    { id: "list", use: "be.list@1", props: { columns } },
  ],
  pages: [],
  connections: [],
});

describe("privacy", () => {
  it("refuses personal data in a public list", () => {
    const result = parseBlueprint(createSite(["guest", "contact", "email"]), MANIFESTS);
    const message = (name: string) => `"${name}" is personal data and every visitor can see this list. Leave it out`;
    expect(result.ok ? [] : result.errors).toEqual([
      { path: "blocks.list.props.columns", message: message("contact") },
      { path: "blocks.list.props.columns", message: message("email") },
    ]);
  });

  it("names the columns that everyone can see", () => {
    const site = createSite(["guest", "day"]);
    expect(parseBlueprint(site, MANIFESTS).ok).toBe(true);
    expect(listPublicColumns(site, MANIFESTS)).toEqual(["guest", "day"]);
  });

  it("must point to a prop that exists", () => {
    expect(parseBlockManifest(create("be.list@1", {}, { publicProp: "columns" }))).toEqual({
      ok: false,
      errors: [{ path: "privacy", message: '"columns" is not in props' }],
    });
  });
});
