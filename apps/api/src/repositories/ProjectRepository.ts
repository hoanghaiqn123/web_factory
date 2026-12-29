import type { Blueprint, BlueprintDraft } from "@web-factory/schema";
import type { IProjectRepository } from "../interfaces/IProjectRepository";

type BlueprintRow = { blueprint: string };

export class ProjectRepository implements IProjectRepository {
  constructor(private readonly db: D1Database) {}

  async save(id: string, blueprint: Blueprint): Promise<void> {
    await this.db.batch([
      this.prepareSave("projects", id, blueprint),
      this.db.prepare("DELETE FROM drafts WHERE id = ?").bind(id),
    ]);
  }

  async saveDraft(id: string, draft: BlueprintDraft): Promise<void> {
    await this.prepareSave("drafts", id, draft).run();
  }

  findBlueprint(id: string): Promise<Blueprint | undefined> {
    return this.find<Blueprint>("projects", id);
  }

  findDraft(id: string): Promise<BlueprintDraft | undefined> {
    return this.find<BlueprintDraft>("drafts", id);
  }

  private prepareSave(table: "projects" | "drafts", id: string, value: Blueprint | BlueprintDraft): D1PreparedStatement {
    return this.db
      .prepare(
        `INSERT INTO ${table} (id, blueprint) VALUES (?, ?)
         ON CONFLICT (id) DO UPDATE SET blueprint = excluded.blueprint, updated_at = CURRENT_TIMESTAMP`,
      )
      .bind(id, JSON.stringify(value));
  }

  private async find<T>(table: "projects" | "drafts", id: string): Promise<T | undefined> {
    const row = await this.db.prepare(`SELECT blueprint FROM ${table} WHERE id = ?`).bind(id).first<BlueprintRow>();
    return row ? (JSON.parse(row.blueprint) as T) : undefined;
  }
}
