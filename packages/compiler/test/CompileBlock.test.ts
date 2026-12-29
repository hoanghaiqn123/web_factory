import { describe, expect, it } from "vitest";
import { buildPageCss, compileBackendBlock, compileFrontendBlock } from "../src";

const ALLOWED = new Set(["react", "@stylexjs/stylex"]);
const styled = (styles: string) =>
  `import * as stylex from "@stylexjs/stylex";
   const styles = stylex.create({ root: ${styles} });
   export default () => <div {...stylex.props(styles.root)} />;`;
const compileFrontend = (source: string) => compileFrontendBlock("fe.test@1", source, ALLOWED);

describe("compileFrontendBlock", () => {
  it("removes types and JSX, and keeps shared imports", async () => {
    const { js, cssRules } = await compileFrontend(
      `import { useState } from "react";
       import type { ReactNode } from "react";
       export default function Test({ title }: { title: ReactNode }) { useState<number>(0); return <b>{title}</b>; }`,
    );
    expect(js).toContain('from "react"');
    expect(js).toContain('_jsx("b"');
    expect(js).not.toMatch(/ReactNode|<number>|<b>/);
    expect(cssRules).toEqual([]);
  });

  it.each([
    ["export default (", "Unexpected token"],
    ['import fs from "node:fs"; export default fs;', 'Import "node:fs" is not allowed'],
    ['export default () => import("https://example.com/x.js");', "Dynamic import is not allowed"],
    ['export * from "https://example.com/x.js";', "Re-exports are not allowed"],
    ['export { a } from "https://example.com/x.js";', "Re-exports are not allowed"],
    ["export const a = 1;", "must have a default export"],
  ])("rejects %s", async (source, message) => {
    await expect(compileFrontend(source)).rejects.toThrow(message);
  });
});

it("compiles a backend block, which may only import types", async () => {
  const { js } = await compileBackendBlock(
    "be.test@1",
    'import type { A } from "x"; export default class B { constructor(private readonly a: A) {} }',
  );
  expect(js).toContain("this.a = a");
  await expect(compileBackendBlock("be.test@1", 'import x from "react"; export default x;')).rejects.toThrow("not allowed");
});

it("orders the rules of all blocks together", async () => {
  // Compiled alone, both padding-top here and padding in the other block would land in layer 2.
  const first = await compileFrontend(styled("{ padding: 8, paddingTop: 48 }"));
  const second = await compileFrontend(styled('{ "--gap": 1, padding: 8 }'));
  const css = buildPageCss([...first.cssRules, ...second.cssRules]);
  expect(css.match(/padding:8px/g)).toHaveLength(1);
  expect(css.indexOf("padding-top:48px")).toBeGreaterThan(css.indexOf("padding:8px"));
});
