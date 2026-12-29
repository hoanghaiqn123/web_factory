import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { BlockManifest } from "@web-factory/schema";
import type { LibraryBlock } from "../src/models/Library";

const readJson = (path: string): unknown => JSON.parse(readFileSync(join(import.meta.dirname, path), "utf8"));
const block = (path: string): LibraryBlock => ({
  manifest: readJson(`../../../packages/blocks/${path}/v1/manifest.json`) as BlockManifest,
  js: `// ${path}`,
  cssRules: [],
});

export const LIBRARY = [block("fe/hero"), block("fe/email-form"), block("be/db-insert")];
export const NEWSLETTER = readJson("../examples/newsletter.json") as {
  blocks: { id: string; use: string; props: Record<string, unknown> }[];
  pages: { path: string; blocks: string[] }[];
  connections: { from: string; to: string }[];
};
