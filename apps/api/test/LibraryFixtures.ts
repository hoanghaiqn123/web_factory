import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { BlockManifest, Style, Wireframe } from "@web-factory/schema";
import type { LibraryBlock } from "../src/models/Library";

const readJson = (path: string): unknown => JSON.parse(readFileSync(join(import.meta.dirname, path), "utf8"));
const block = (path: string, version = 1): LibraryBlock => ({
  manifest: readJson(`../../../packages/blocks/${path}/v${version}/manifest.json`) as BlockManifest,
  js: `// ${path}`,
  cssRules: [],
});

export const STYLE = readJson("../../../packages/styles/seeds/japandi.json") as Style;
export const LIBRARY = [block("fe/hero"), block("fe/email-form", 2), block("be/db-insert")];
export const NEWSLETTER = readJson("../examples/newsletter.json") as {
  language: string;
  blocks: { id: string; use: string; props: Record<string, unknown> }[];
  pages: { path: string; blocks: string[] }[];
  connections: { from: string; to: string }[];
};
/** Leads to the same site as NEWSLETTER. */
export const WIREFRAME: Wireframe = {
  language: NEWSLETTER.language,
  style: STYLE.id,
  sections: NEWSLETTER.blocks.filter(({ use }) => use.startsWith("fe.")).map(({ id, use }) => ({ id, use, summary: `Phần ${id}` })),
  pages: NEWSLETTER.pages.map(({ path, blocks }) => ({ path, name: "Trang chủ", sections: blocks })),
};
