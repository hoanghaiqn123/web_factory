import type { Wireframe } from "@web-factory/schema";
import type { IWireframeRepository } from "../interfaces/IWireframeRepository";
import type { ProjectWireframe } from "../models/Wireframe";

type WireframeRow = { prompt: string; wireframe: string };

export class WireframeRepository implements IWireframeRepository {
  constructor(private readonly db: D1Database) {}

  async save(id: string, { prompt, wireframe }: ProjectWireframe): Promise<void> {
    await this.db
      .prepare(
        `INSERT INTO wireframes (id, prompt, wireframe) VALUES (?, ?, ?)
         ON CONFLICT (id) DO UPDATE SET prompt = excluded.prompt, wireframe = excluded.wireframe, updated_at = CURRENT_TIMESTAMP`,
      )
      .bind(id, prompt, JSON.stringify(wireframe))
      .run();
  }

  async find(id: string): Promise<ProjectWireframe | undefined> {
    const row = await this.db.prepare("SELECT prompt, wireframe FROM wireframes WHERE id = ?").bind(id).first<WireframeRow>();
    return row ? { prompt: row.prompt, wireframe: JSON.parse(row.wireframe) as Wireframe } : undefined;
  }
}
