import { describe, expect, it } from "vitest";
import { z } from "zod";
import { blockManifestSchema, blueprintSchema, checkPortData, parseBlockManifest, resolveProps } from "../src";
import type { CheckResult } from "../src";
import { DB_INSERT, EMAIL_FORM, HERO } from "./Fixtures";

const pathsOf = (result: CheckResult<unknown>) => (result.ok ? [] : result.errors.map(({ path }) => path));

describe("parseBlockManifest", () => {
  it.each([HERO, EMAIL_FORM, DB_INSERT])("accepts $id", (manifest) => {
    expect(parseBlockManifest(manifest)).toEqual({ ok: true, value: manifest });
  });

  it.each(["hero@1", "fe.Hero@1", "fe.hero", "fe.hero@0", "db.hero@1"])("rejects the id %s", (id) => {
    expect(pathsOf(parseBlockManifest({ ...HERO, id }))).toEqual(["id"]);
  });

  it("rejects source code and unknown permissions", () => {
    expect(pathsOf(parseBlockManifest({ ...HERO, permissions: ["root"], source: "x" }))).toEqual(["permissions.0", ""]);
  });

  it("rejects a default that does not fit and a required name that does not exist", () => {
    const props = {
      type: "object",
      properties: { items: { type: "array", items: { type: "integer", default: "x" } }, size: { type: "string", enum: ["s"], default: "m" } },
      required: ["title"],
    };
    expect(pathsOf(parseBlockManifest({ ...HERO, props }))).toEqual([
      "props.required",
      "props.properties.items.items.default",
      "props.properties.size.default",
    ]);
  });
});

describe("name clashes", () => {
  const ports = { in: { title: { type: "string" } }, out: { submit: { type: "string" } } };

  it("rejects an FE port that becomes the same React prop as another name", () => {
    expect(pathsOf(parseBlockManifest({ ...HERO, ports }))).toEqual(["ports"]);
    const props = { type: "object", properties: { onSubmit: { type: "string" } } };
    expect(pathsOf(parseBlockManifest({ ...HERO, props, ports }))).toEqual(["ports"]);
  });

  it("allows the same names in a BE block", () => {
    expect(parseBlockManifest({ ...HERO, id: "be.hero@1", ports }).ok).toBe(true);
  });
});

it("checks port data, identifiers and list length", () => {
  const columns = { type: "array", items: { type: "string", format: "identifier" }, minItems: 1 } as const;
  expect(checkPortData(columns, ["email"])).toEqual({ ok: true, value: ["email"] });
  expect(checkPortData(columns, []).ok).toBe(false);
  expect(pathsOf(checkPortData(columns, ['a"; DROP TABLE x']))).toEqual(["0"]);
});

describe("resolveProps", () => {
  it("fills in defaults", () => {
    expect(resolveProps(HERO, { title: "Hi" })).toEqual({ ok: true, value: { title: "Hi", align: "center" } });
    expect(resolveProps(EMAIL_FORM, undefined)).toEqual({ ok: true, value: { button: "Send" } });
  });

  it("reports missing, wrong and unknown props together", () => {
    const result = resolveProps(HERO, { align: "left", color: "red" });
    expect(pathsOf(result)).toEqual(["title", "align", ""]);
    expect(JSON.stringify(result)).toContain('\\"color\\"');
  });

  it("rejects props for a block that takes none", () => {
    const block = { ...HERO, props: { type: "object" as const, properties: {} } };
    expect(resolveProps(block, {}).ok).toBe(true);
    expect(resolveProps(block, { title: "Hi" }).ok).toBe(false);
  });
});

it("can be exported as JSON Schema for MCP tools", () => {
  for (const schema of [blockManifestSchema, blueprintSchema]) {
    expect(z.toJSONSchema(schema, { io: "input" })).toMatchObject({ type: "object", additionalProperties: false });
  }
});
