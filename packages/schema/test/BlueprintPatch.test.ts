import { describe, expect, it } from "vitest";
import { applyPatch, describeBlock } from "../src";
import { DB_INSERT, EMAIL_FORM } from "./Fixtures";

const CURRENT = {
  language: "vi",
  blocks: [
    { id: "hero", use: "fe.hero@1", props: { title: "Hi", subtitle: "There" } },
    { id: "form", use: "fe.email-form@1", props: {} },
    { id: "save", use: "be.db-insert@1", props: { table: "a" } },
  ],
  pages: [{ path: "/", blocks: ["hero", "form"] }],
  connections: [{ from: "form.submit", to: "save.input" }, { from: "save.result", to: "form.status" }],
};

describe("applyPatch", () => {
  it("starts from nothing", () => {
    expect(applyPatch(undefined, { pages: [{ path: "/", blocks: [] }] })).toEqual({
      blocks: [],
      pages: [{ path: "/", blocks: [] }],
      connections: [],
    });
  });

  it("changes only what is sent", () => {
    const result = applyPatch(CURRENT, { blocks: [{ id: "hero", props: { title: "Bye", subtitle: null } }] });
    expect(result).toEqual({ ...CURRENT, blocks: [{ ...CURRENT.blocks[0], props: { title: "Bye" } }, ...CURRENT.blocks.slice(1)] });
  });

  it("removes a block together with its place on the page and its connections", () => {
    expect(applyPatch(CURRENT, { remove: ["form"] })).toEqual({
      language: "vi",
      blocks: [CURRENT.blocks[0], CURRENT.blocks[2]],
      pages: [{ path: "/", blocks: ["hero"] }],
      connections: [],
    });
  });

  it("removes pages and connections, and does not repeat a connection", () => {
    const [submit, result] = CURRENT.connections;
    const changed = applyPatch(CURRENT, { remove: ["/", "form.submit -> save.input"], connections: result ? [result] : [] });
    expect(changed).toMatchObject({ pages: [], connections: [result] });
    expect(changed.connections).not.toContainEqual(submit);
  });

  it("starts a block over when it is removed and sent again", () => {
    const hero = { id: "hero", use: "fe.hero@2", props: { title: "New" } };
    expect(applyPatch(CURRENT, { remove: ["hero"], blocks: [hero] })).toMatchObject({
      blocks: [CURRENT.blocks[1], CURRENT.blocks[2], hero],
      pages: [{ path: "/", blocks: ["hero", "form"] }],
    });
  });
});

it("describes blocks briefly", () => {
  expect(describeBlock(EMAIL_FORM)).toBe(
    `fe.email-form@1: Form with one email field.
  props { button?: string = "Send" }
  in status { ok: boolean }
  out submit { email: string }`,
  );
  expect(describeBlock(DB_INSERT)).toContain("  in input { any }\n  out result { ok: boolean, id?: integer }");
});
