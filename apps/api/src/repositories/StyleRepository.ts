import type { Style } from "@web-factory/schema";
import type { IStyleRepository } from "../interfaces/IStyleRepository";

type StyleRow = { style: string };

export class StyleRepository implements IStyleRepository {
  constructor(private readonly db: D1Database) {}

  async findById(id: string): Promise<Style | undefined> {
    const row = await this.db.prepare("SELECT style FROM styles WHERE id = ?").bind(id).first<StyleRow>();
    return row ? toStyle(row) : undefined;
  }

  async list(): Promise<Style[]> {
    const { results } = await this.db.prepare("SELECT style FROM styles ORDER BY id").all<StyleRow>();
    return results.map(toStyle);
  }
}

function toStyle({ style }: StyleRow): Style {
  return JSON.parse(style) as Style;
}
