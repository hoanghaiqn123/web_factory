import { describe, expect, it } from "vitest";
import { parseBlueprint } from "../src";
import { MANIFESTS } from "./Fixtures";

// The example in README.md.
const README_EXAMPLE = {
  language: "vi",
  blocks: [
    { id: "hero", use: "fe.hero@1", props: { title: "Cà phê Sớm Mai" } },
    { id: "form", use: "fe.email-form@1", props: { button: "Đăng ký" } },
    { id: "save", use: "be.db-insert@1", props: { table: "subscribers" } },
  ],
  pages: [{ path: "/", blocks: ["hero", "form"] }],
  connections: [
    { from: "form.submit", to: "save.input" },
    { from: "save.result", to: "form.status" },
  ],
};

const errorsOf = (changes: object) => {
  const result = parseBlueprint({ ...README_EXAMPLE, ...changes }, MANIFESTS);
  return result.ok ? [] : result.errors;
};

describe("parseBlueprint", () => {
  it("accepts the README example", () => {
    expect(parseBlueprint(README_EXAMPLE, MANIFESTS)).toEqual({ ok: true, value: README_EXAMPLE });
  });

  it("accepts a blueprint without connections", () => {
    expect(parseBlueprint({ language: "en", blocks: [], pages: [] }, MANIFESTS)).toEqual({ ok: true, value: { language: "en", blocks: [], pages: [], connections: [] } });
  });

  it("rejects a wrong structure", () => {
    expect(errorsOf({ pages: [{ path: "home", blocks: [] }], extra: 1 }).map(({ path }) => path)).toEqual(["pages.0.path", ""]);
  });

  it("reports every problem at once, without repeating an unknown block", () => {
    const blocks = [
      { id: "hero", use: "fe.hero@1" },
      { id: "form", use: "fe.missing@1" },
      { id: "save", use: "be.db-insert@1", props: { table: 1 } },
    ];
    const errors = errorsOf({ blocks, pages: [{ path: "/", blocks: ["hero", "form", "footer"] }] });
    expect(errors.map(({ path }) => path)).toEqual(["blocks.hero.props.title", "blocks.form.use", "blocks.save.props.table", "pages./.blocks"]);
  });

  it("rejects repeated ids, paths, page blocks and connections", () => {
    const [connection] = README_EXAMPLE.connections;
    const errors = errorsOf({
      blocks: [...README_EXAMPLE.blocks, { id: "hero", use: "fe.email-form@1" }],
      pages: [{ path: "/", blocks: ["hero", "hero"] }, { path: "/", blocks: [] }],
      connections: [connection, connection],
    });
    expect(errors.map(({ path }) => path)).toEqual(["blocks.hero", "pages./", "pages./.blocks", "connections.form.submit -> save.input"]);
  });

  it("rejects a BE block on a page", () => {
    expect(errorsOf({ pages: [{ path: "/", blocks: ["save"] }] })).toEqual([
      { path: "pages./.blocks", message: '"save" is a BE block and cannot be on a page' },
    ]);
  });

  it("rejects ports that nothing is connected to", () => {
    const [connection] = README_EXAMPLE.connections;
    expect(errorsOf({ connections: [connection] })).toEqual([
      { path: "connections.form.status", message: "Nothing is connected to this in port" },
      { path: "connections.save.result", message: "This out port is not connected to anything" },
    ]);
  });

  it.each([
    ["ghost.submit", "save.input", 'Block "ghost" is not in blocks'],
    ["form", "save.input", '"form" must look like "form.submit"'],
    ["form.send", "save.input", '"form" has no out port "send". Available: submit'],
    ["form.constructor", "save.input", '"form" has no out port "constructor". Available: submit'],
    ["form.submit", "hero.input", '"hero" has no in port "input". Available: none'],
    ["save.input", "form.status", '"save" has no out port "input". Available: result'],
    ["form.submit", "form.status", "Types do not match: value.ok is required but may be missing"],
  ])("rejects %s -> %s", (from, to, message) => {
    expect(errorsOf({ connections: [{ from, to }] })).toEqual([{ path: `connections.${from} -> ${to}`, message }]);
  });
});
