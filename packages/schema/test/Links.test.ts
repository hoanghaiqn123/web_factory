import { describe, expect, it } from "vitest";
import { parseBlueprint } from "../src";
import type { BlockManifest } from "../src";

const LINK = { type: "string", format: "link" } as const;
const NAV: BlockManifest = {
  id: "fe.nav@1",
  description: "Menu.",
  props: {
    type: "object",
    properties: { links: { type: "array", items: { type: "object", properties: { href: LINK }, required: ["href"] } } },
  },
  ports: { in: {}, out: {} },
  permissions: [],
};

function errorsOf(...links: string[]): string[] {
  const result = parseBlueprint(
    {
      language: "en",
      blocks: [{ id: "nav", use: NAV.id, props: { links: links.map((href) => ({ href })) } }, { id: "price", use: NAV.id }],
      pages: [{ path: "/", blocks: ["nav", "price"] }, { path: "/items/:id", blocks: ["nav"] }],
    },
    new Map([[NAV.id, NAV]]),
  );
  return result.ok ? [] : result.errors.map(({ path, message }) => `${path}: ${message}`);
}

describe("links", () => {
  it("may lead to pages, blocks and other sites", () => {
    expect(errorsOf("/", "/items/5?tab=1", "/#price", "https://example.com/x", "mailto:a@example.com", "tel:0900")).toEqual([]);
  });

  it("must lead somewhere", () => {
    expect(errorsOf("/menu", "/#none", "#price")).toEqual([
      'blocks.nav.props: Link "/menu": no such page. Available: /, /items/:id',
      'blocks.nav.props: Link "/#none": no block "none" on page "/". Available: #nav, #price',
      // The menu is also on the other page, where this block is missing.
      'blocks.nav.props: Link "#price": no block "price" on page "/items/:id". Available: #nav',
    ]);
  });

  it.each(["javascript:alert(1)", "//example.com", "http://example.com", "menu", ""])("may not be %s", (link) => {
    expect(errorsOf(link)[0]).toContain("Must look like");
  });
});
