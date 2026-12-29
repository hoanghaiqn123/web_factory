import type { CssRule } from "@web-factory/compiler";
import type { BlockManifest } from "@web-factory/schema";
import type { IBlockRepository } from "../interfaces/IBlockRepository";
import type { LibraryBlock, NewLibraryBlock } from "../models/Library";

type BlockRow = { manifest: string; js: string; css_rules: string };

export class BlockRepository implements IBlockRepository {
  constructor(private readonly db: D1Database) {}

  async insert({ manifest, source, js, cssRules }: NewLibraryBlock): Promise<boolean> {
    const { meta } = await this.db
      .prepare("INSERT INTO blocks (id, manifest, source, js, css_rules) VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING")
      .bind(manifest.id, JSON.stringify(manifest), source, js, JSON.stringify(cssRules))
      .run();
    return meta.changes > 0;
  }

  async findByIds(ids: readonly string[]): Promise<LibraryBlock[]> {
    // One JSON parameter instead of one per id, because D1 limits the number of parameters.
    const { results } = await this.db
      .prepare("SELECT manifest, js, css_rules FROM blocks WHERE id IN (SELECT value FROM json_each(?))")
      .bind(JSON.stringify(ids))
      .all<BlockRow>();
    return results.map((row) => ({
      manifest: JSON.parse(row.manifest) as BlockManifest,
      js: row.js,
      cssRules: JSON.parse(row.css_rules) as CssRule[],
    }));
  }
}
