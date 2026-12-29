import type { Blueprint, BlueprintDraft } from "@web-factory/schema";
import type { IProjectRepository } from "../src/interfaces/IProjectRepository";

export class FakeProjectRepository implements IProjectRepository {
  readonly blueprints = new Map<string, Blueprint>();
  readonly drafts = new Map<string, BlueprintDraft>();

  async save(id: string, blueprint: Blueprint): Promise<void> {
    this.blueprints.set(id, blueprint);
    this.drafts.delete(id);
  }

  async findBlueprint(id: string): Promise<Blueprint | undefined> {
    return this.blueprints.get(id);
  }

  async saveDraft(id: string, draft: BlueprintDraft): Promise<void> {
    this.drafts.set(id, draft);
  }

  async findDraft(id: string): Promise<BlueprintDraft | undefined> {
    return this.drafts.get(id);
  }
}
