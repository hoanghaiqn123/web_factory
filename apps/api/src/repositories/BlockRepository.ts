import type { CssRule } from "@web-factory/compiler";
import type { BlockManifest } from "@web-factory/schema";
import type { IBlockRepository } from "../interfaces/IBlockRepository";
import type { BlockKind, LibraryBlock, NewLibraryBlock } from "../models/Library";

type BlockRow = { manifest: string; js: string; css_rules: string };

const IS_LATEST = `NOT EXISTS (
  SELECT 1 FROM blocks AS newer WHERE newer.name = blocks.name AND newer.version > blocks.version
)`;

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

  async list(kind: BlockKind, limit: number): Promise<BlockManifest[]> {
    const { results } = await this.db
      .prepare(`SELECT manifest FROM blocks WHERE substr(id, 1, 3) = ? AND ${IS_LATEST} ORDER BY id LIMIT ?`)
      .bind(`${kind}.`, limit)
      .all<Pick<BlockRow, "manifest">>();
    return results.map(toManifest);
  }

  async search(words: readonly string[], limit: number): Promise<BlockManifest[]> {
    // Quotes make each word plain text, so it cannot be an FTS5 operator.
    const query = words.map((word) => `"${word.replaceAll('"', "")}"`).join(" OR ") || '""';
    const { results } = await this.db
      .prepare(
        `SELECT manifest FROM blocks
         LEFT JOIN (SELECT id, rank FROM block_search WHERE block_search MATCH ?) AS match USING (id)
         WHERE ${IS_LATEST}
         ORDER BY match.rank IS NULL, match.rank, id
         LIMIT ?`,
      )
      .bind(query, limit)
      .all<Pick<BlockRow, "manifest">>();
    return results.map(toManifest);
  }
}

function toManifest({ manifest }: Pick<BlockRow, "manifest">): BlockManifest {
  return JSON.parse(manifest) as BlockManifest;
}
