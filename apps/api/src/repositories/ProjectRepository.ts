import type { Blueprint } from "@web-factory/schema";
import type { IProjectRepository } from "../interfaces/IProjectRepository";

export class ProjectRepository implements IProjectRepository {
  constructor(private readonly db: D1Database) {}

  async save(id: string, blueprint: Blueprint): Promise<void> {
    await this.db
      .prepare(
        `INSERT INTO projects (id, blueprint) VALUES (?, ?)
         ON CONFLICT (id) DO UPDATE SET blueprint = excluded.blueprint, updated_at = CURRENT_TIMESTAMP`,
      )
      .bind(id, JSON.stringify(blueprint))
      .run();
  }

  async findBlueprint(id: string): Promise<Blueprint | undefined> {
    const row = await this.db
      .prepare("SELECT blueprint FROM projects WHERE id = ?")
      .bind(id)
      .first<{ blueprint: string }>();
    return row ? (JSON.parse(row.blueprint) as Blueprint) : undefined;
  }
}
